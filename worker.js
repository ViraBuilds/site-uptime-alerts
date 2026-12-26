/**
 * site-uptime-alerts - Cloudflare Worker
 *
 * A free uptime monitor: a cron trigger runs a check round every 10 minutes,
 * each site is fetched with a 10-second timeout, results are stored in KV
 * (one key, one write per round), and Telegram alerts are sent when a site
 * goes down (after 2 consecutive failed checks) and when it comes back up.
 * A daily summary lands in the same chat at 08:00 UTC.
 *
 * HTTP endpoints on the worker URL:
 *   GET /                  -> short JSON note that the worker is running.
 *   GET /status            -> stored state: latest check results + 24h history
 *                             per site. Public by design: it feeds the status
 *                             page and contains no secrets, only check results.
 *                             Returns 503 {"ok":false,"error":"no status yet"}
 *                             when KV is not bound or nothing is stored yet.
 *   GET /check?key=SECRET  -> runs one check round immediately (alerts
 *                             included) so the owner can test without waiting
 *                             10 minutes. Only works when key equals the
 *                             CHECK_SECRET secret; otherwise returns 403.
 *
 * Secrets (set with `npx wrangler secret put ...`, never hard-coded):
 *   BOT_TOKEN     - Telegram bot token from @BotFather
 *   CHAT_ID       - chat id the alerts are sent to
 *   CHECK_SECRET  - guards the manual /check endpoint
 *
 * Free tier only: no database, no Durable Objects, no paid add-ons -
 * Cloudflare Workers free plan + KV free tier.
 */

// ============================================================================
// SITES - the ONLY place you edit to add or remove a monitored site.
//
// Fields per site:
//   name           label shown in Telegram alerts and on the status page
//   url            the page to check
//   expectedStatus optional HTTP status to expect (default 200). A redirect
//                  that ends on the expected status counts as UP.
//   mustContain    optional short string that must appear in the page body
//                  (e.g. your business name). If the page loads but the
//                  string is missing, the check counts as DOWN - this catches
//                  "the wrong page loads" failures like hosting error pages. mustNotContain: optional string or array of error-page phrases (case-insensitive); if found in the body, the check counts as DOWN even on HTTP 200.00.
//
// The three sites below are real, public, stable demo sites.
// REPLACE THEM WITH YOUR OWN SITES.
// ============================================================================
const SITES = [
  { name: "Vira Portfolio", url: "https://virabuilds.github.io/vira-portfolio/" },
  { name: "Example", url: "https://example.com/" },
  { name: "Wikipedia", url: "https://www.wikipedia.org/" },
];

const CHECK_TIMEOUT_MS = 10000;  // each check is aborted after 10 seconds
const HISTORY_LIMIT = 144;       // one entry per 10-minute check = 24 hours of history
const DOWN_ALERT_AFTER = 2;      // DOWN alert only after this many consecutive failures
const TELEGRAM_TIMEOUT_MS = 10000;
const STATE_KEY = "state";

export default {
  async scheduled(controller, env, ctx) {
    // Two cron triggers are configured in wrangler.toml. The 10-minute cron
    // runs check rounds; the 08:00 UTC cron sends the daily summary.
    if (controller.cron === "0 8 * * *") {
      await sendDailySummary(env);
      return;
    }
    await runCheckRound(env);
  },

  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/status") return handleStatus(env);
    if (url.pathname === "/check") return handleManualCheck(url, env);

    return jsonResponse(200, {
      ok: true,
      worker: "site-uptime-alerts",
      note: "Worker is running. GET /status for check results; GET /check?key=YOUR_CHECK_SECRET runs one check round now.",
    });
  },
};

// ---------------------------------------------------------------------------
// One check round: check every site, update the state, send any alerts.
// ---------------------------------------------------------------------------
async function runCheckRound(env) {
  const state = await loadState(env);
  const nowISO = new Date().toISOString();
  const pendingAlerts = [];

  for (const site of SITES) {
    const prev = state.sites[site.name] || newSiteState();
    const result = await checkSite(site);

    const next = { ...prev, history: (prev.history || []).slice() };
    next.history.push({ t: nowISO, ok: result.ok, ms: result.responseMs });
    if (next.history.length > HISTORY_LIMIT) {
      next.history = next.history.slice(-HISTORY_LIMIT);
    }

    next.lastCheck = nowISO;
    next.lastStatusCode = result.statusCode;
    next.lastResponseMs = result.responseMs;

    if (result.ok) {
      const wasDown = prev.status === "down";
      next.status = "up";
      next.consecutiveFailures = 0;
      next.downSince = null;
      if (wasDown && prev.downSince) {
        // First successful check after a down period: tell the owner how long
        // the site was down.
        pendingAlerts.push(buildUpAlert(site, prev.downSince, nowISO));
      }
    } else {
      next.consecutiveFailures = (prev.consecutiveFailures || 0) + 1;
      next.status = "down";
      if (!next.downSince) next.downSince = nowISO;
      // Alert only on the 2nd consecutive failure: a single failed check is
      // recorded in the history but does not alert (avoids false alarms).
      if (next.consecutiveFailures === DOWN_ALERT_AFTER) {
        pendingAlerts.push(buildDownAlert(site, result, next.consecutiveFailures, nowISO));
      }
    }

    state.sites[site.name] = next;
  }

  state.generatedAt = new Date().toISOString();
  await saveState(env, state);

  // Alerts are sent after the state is saved, so a slow Telegram call can
  // never lose a round of check results.
  let alertsSent = 0;
  for (const text of pendingAlerts) {
    const sent = await sendTelegramMessage(env, text);
    if (sent) alertsSent++;
  }

  return { state, alertsSent };
}

// ---------------------------------------------------------------------------
// One site check: fetch the URL with a 10-second timeout, measure the response
// time with Date.now() around the fetch, and decide UP or DOWN.
// Redirects are followed (the default fetch behaviour), so a redirect that
// ends on a successful page counts as UP. fetch() stops after a bounded
// number of redirects, so a redirect loop cannot run forever.
// ---------------------------------------------------------------------------
async function checkSite(site) {
  const expectedStatus = typeof site.expectedStatus === "number" ? site.expectedStatus : 200;
  const startedAt = Date.now();
  try {
    const response = await fetch(site.url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
      headers: { "user-agent": "site-uptime-alerts/1.0 (uptime check)" },
    });
    const responseMs = Date.now() - startedAt;

    if (response.status !== expectedStatus) {
      await cancelBody(response);
      return {
        ok: false,
        statusCode: response.status,
        responseMs: responseMs,
        error: "HTTP " + response.status + " (expected " + expectedStatus + ")",
      };
    }

    if (site.mustContain || site.mustNotContain) {
      const forbidden = (Array.isArray(site.mustNotContain) ? site.mustNotContain : [site.mustNotContain]).filter(Boolean); const body = await response.text(); const lowerBody = body.toLowerCase(); const matched = forbidden.find((phrase) => lowerBody.includes(String(phrase).toLowerCase())); if (matched !== undefined) { return { ok: false, statusCode: response.status, responseMs, error: 'page loaded but error text found: "' + matched + '"', }; }
      if (site.mustContain && !body.includes(site.mustContain)) {
        return {
          ok: false,
          statusCode: response.status,
          responseMs: responseMs,
          error: 'page loaded but "' + site.mustContain + '" was not found in the body',
        };
      }
      return { ok: true, statusCode: response.status, responseMs: responseMs };  
    }

    await cancelBody(response);
    return { ok: true, statusCode: response.status, responseMs: responseMs };  
  } catch (err) {
    // The fetch threw: a timeout (AbortSignal.timeout -> TimeoutError) or a
    // network error. No HTTP status code and no meaningful response time.
    const name = err && err.name;
    if (name === "TimeoutError" || name === "AbortError") {
      return {
        ok: false,
        statusCode: null,
        responseMs: null,
        error: "timed out after " + Math.round(CHECK_TIMEOUT_MS / 1000) + "s",
      };
    }
    return {
      ok: false,
      statusCode: null,
      responseMs: null,
      error: "network error: " + (err && err.message ? err.message : "request failed"),
    };
  }
}

// Free the unused response body so the connection is not left hanging.
async function cancelBody(response) {
  try {
    if (response && response.body) await response.body.cancel();
  } catch (err) {
    // nothing to do
  }
}

function newSiteState() {
  return {
    status: "unknown",
    lastCheck: null,
    lastStatusCode: null,
    lastResponseMs: null,
    consecutiveFailures: 0,
    downSince: null,
    history: [],
  };
}

// ---------------------------------------------------------------------------
// Telegram alerts (Bot API, plain text).
//
// parse_mode is NOT set on purpose: Telegram then renders the message
// literally, so site names, URLs and error text cannot break any formatting.
// cleanText() additionally strips control characters from owner-configured
// strings to keep messages tidy.
// ---------------------------------------------------------------------------
async function sendTelegramMessage(env, text) {
  if (!env.BOT_TOKEN || !env.CHAT_ID) {
    console.log("BOT_TOKEN / CHAT_ID secrets are not set - alert not sent. Set them with `npx wrangler secret put BOT_TOKEN` and `npx wrangler secret put CHAT_ID`.");
    return false;
  }
  try {
    const response = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: env.CHAT_ID,
        text: text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.log("Telegram sendMessage failed: HTTP " + response.status);
      return false;
    }
    return true;
  } catch (err) {
    console.log("Telegram sendMessage error: " + (err && err.message ? err.message : String(err)));
    return false;
  }
}

function buildDownAlert(site, result, consecutiveFailures, nowISO) {
  const lines = [
    "DOWN: " + cleanText(site.name),
    cleanText(site.url),
    "Failed: " + (result.error || "check failed"),
  ];
  if (result.responseMs !== null && result.responseMs !== undefined) {
    lines.push("Response time: " + result.responseMs + " ms");
  }
  lines.push("Checked at: " + formatUtc(nowISO));
  lines.push("This is the " + ordinal(consecutiveFailures) + " failed check in a row.");
  return lines.join("\n");
}

function buildUpAlert(site, downSinceISO, nowISO) {
  const minutes = Math.round((Date.parse(nowISO) - Date.parse(downSinceISO)) / 60000);
  const downtime = minutes >= 1
    ? minutes + (minutes === 1 ? " minute" : " minutes")
    : "less than a minute";
  return [
    "UP: " + cleanText(site.name),
    cleanText(site.url),
    "Back up. Total downtime: " + downtime + ".",
    "Recovered at: " + formatUtc(nowISO),
  ].join("\n");
}

// Daily summary at 08:00 UTC: one message listing every site's uptime over
// the last 24 hours (from the stored history), its average response time and
// its number of down incidents. A site without history yet gets the honest
// answer "no checks yet" instead of an invented number.
async function sendDailySummary(env) {
  const state = await loadState(env);
  const day = new Date().toISOString().slice(0, 10);
  const lines = ["site-uptime-alerts daily summary - " + day + " (UTC, last 24 hours)", ""];

  for (const site of SITES) {
    const s = state.sites ? state.sites[site.name] : null;
    const history = s && Array.isArray(s.history) ? s.history : [];
    if (history.length === 0) {
      lines.push(site.name + ": no checks yet");
      continue;
    }
    const okCount = history.filter((e) => e && e.ok).length;
    const msValues = history.filter((e) => e && typeof e.ms === "number").map((e) => e.ms);
    const avgMs = msValues.length
      ? Math.round(msValues.reduce((a, b) => a + b, 0) / msValues.length)
      : null;
    const incidents = countDownIncidents(history);
    lines.push(
      site.name + ": " + String(s.status || "unknown").toUpperCase() +
      " - uptime " + formatUptime(okCount, history.length) +
      " (" + okCount + "/" + history.length + " checks), avg response " +
      (avgMs === null ? "n/a" : avgMs + " ms") +
      ", down incidents: " + incidents
    );
  }

  await sendTelegramMessage(env, lines.join("\n"));
}

// ---------------------------------------------------------------------------
// State in KV: ALL state lives in ONE key named "state" - one JSON object.
// The Worker writes it once per cron run, so 10-minute checks cost 144 KV
// writes per day, inside the KV free tier's 1,000 writes/day. (If you ever
// add cron schedules or check far more often, check Cloudflare's current KV
// limits first: https://developers.cloudflare.com/kv/platform/pricing/)
// ---------------------------------------------------------------------------
async function loadState(env) {
  if (!env.STATUS_KV) return { generatedAt: null, sites: {} };
  let state = null;
  try {
    state = await env.STATUS_KV.get(STATE_KEY, "json");
  } catch (err) {
    state = null;
  }
  if (state && typeof state === "object" && state.sites && typeof state.sites === "object") {
    return state;
  }
  return { generatedAt: null, sites: {} };
}

async function saveState(env, state) {
  if (!env.STATUS_KV) {
    console.log("STATUS_KV is not bound - create a namespace (`npx wrangler kv namespace create STATUS_KV`) and paste its id into wrangler.toml. Nothing was stored.");
    return;
  }
  await env.STATUS_KV.put(STATE_KEY, JSON.stringify(state));
}

// Shape returned by /status and consumed by the status page (the same shape
// as the sample status.json, minus the "sample" and "note" fields).
function buildStatusPayload(state) {
  const sites = [];
  for (const site of SITES) {
    const s = (state.sites && state.sites[site.name]) || newSiteState();
    const history = Array.isArray(s.history) ? s.history : [];
    const okCount = history.filter((e) => e && e.ok).length;
    sites.push({
      name: site.name,
      url: site.url,
      status: s.status || "unknown",
      lastCheck: s.lastCheck || null,
      lastStatusCode: s.lastStatusCode === undefined ? null : s.lastStatusCode,
      lastResponseMs: s.lastResponseMs === undefined ? null : s.lastResponseMs,
      consecutiveFailures: s.consecutiveFailures || 0,
      downSince: s.downSince || null,
      uptime24h: history.length ? Math.round((okCount / history.length) * 1000) / 10 : null,
      history: history,
    });
  }
  return { generatedAt: state.generatedAt || null, sites: sites };
}

// ---------------------------------------------------------------------------
// HTTP endpoint handlers
// ---------------------------------------------------------------------------
async function handleStatus(env) {
  if (!env.STATUS_KV) return noStatusYet();
  let state = null;
  try {
    state = await env.STATUS_KV.get(STATE_KEY, "json");
  } catch (err) {
    state = null;
  }
  if (!state || !state.sites) return noStatusYet();
  return jsonResponse(200, buildStatusPayload(state));
}

function noStatusYet() {
  return jsonResponse(503, { ok: false, error: "no status yet" });
}

// Manual check round, guarded by the CHECK_SECRET secret so only the owner
// can trigger it. Run it from a browser or curl:
//   https://<your-worker>.workers.dev/check?key=<CHECK_SECRET>
// This is how you test alerts without waiting 10 minutes.
async function handleManualCheck(url, env) {
  const key = url.searchParams.get("key") || "";
  if (!env.CHECK_SECRET || key !== env.CHECK_SECRET) {
    return jsonResponse(403, { ok: false, error: "forbidden" });
  }
  const { state, alertsSent } = await runCheckRound(env);
  const payload = buildStatusPayload(state);
  return jsonResponse(200, {
    ok: true,
    message: "Check round complete. Any alerts due this round were sent to Telegram.",
    alertsSent: alertsSent,
    telegramConfigured: Boolean(env.BOT_TOKEN && env.CHAT_ID),
    generatedAt: payload.generatedAt,
    sites: payload.sites,
  });
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function ordinal(n) {
  const rem10 = n % 10;
  const rem100 = n % 100;
  if (rem10 === 1 && rem100 !== 11) return n + "st";
  if (rem10 === 2 && rem100 !== 12) return n + "nd";
  if (rem10 === 3 && rem100 !== 13) return n + "rd";
  return n + "th";
}

function formatUtc(iso) {
  return String(iso).replace("T", " ").slice(0, 16) + " UTC";
}

function formatUptime(okCount, total) {
  if (!total) return "no checks yet";
  return (Math.round((okCount / total) * 1000) / 10).toFixed(1) + "%";
}

function cleanText(value) {
  return String(value === null || value === undefined ? "" : value)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim();
}

// A "down incident" = a run of DOWN_ALERT_AFTER (2) or more consecutive failed
// checks in the stored history - i.e. a down period that triggered (or would
// have triggered) a DOWN alert. Single failed checks are recorded in the
// history but never alert, so they are not counted as incidents here.
function countDownIncidents(history) {
  let incidents = 0;
  let run = 0;
  for (const entry of history) {
    if (entry && entry.ok === false) {
      run++;
      if (run === DOWN_ALERT_AFTER) incidents++;
    } else {
      run = 0;
    }
  }
  return incidents;
}

const RESPONSE_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  // /status is read by the status page from another origin (e.g. GitHub Pages).
  "access-control-allow-origin": "*",
};

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body, null, 2) + "\n", {
    status: status,
    headers: RESPONSE_HEADERS,
  });
}
