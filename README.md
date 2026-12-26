# site-uptime-alerts

A free uptime monitor that checks your website every 10 minutes and sends a Telegram message the moment it goes down — and when it comes back up. No monthly fee, no paid add-ons.

**Live demo (sample data): [virabuilds.github.io/site-uptime-alerts](https://virabuilds.github.io/site-uptime-alerts/)**

## Who it's for

Small businesses and freelancers — barbers, salons, cafés, plumbers, tutors — whose website brings in bookings. If the site goes down, customers cannot book, and without a monitor nobody notices until someone emails you. This tool notices for you: it checks every 10 minutes, tells you in Telegram when the site is down, tells you again when it is back, and gives you a small public status page you can link to.

## What it replaces

The paid plans of UptimeRobot and Pingdom. UptimeRobot has a free tier, but it limits how many monitors you can run and how often it checks. Pingdom offers a time-limited free trial; its monitoring plans are paid. Before paying either provider for anything, check the providers' current pricing — then compare it with what this repo does for free on the Cloudflare Workers free plan: your own site list, 10-minute checks, Telegram alerts, and a status page.

## Screenshots

Real renders of the live demo status page (sample data):

![Status page on a desktop screen](screenshots/site-uptime-alerts-desktop.png)

![Status page at phone width](screenshots/site-uptime-alerts-mobile.png)

## Files

| File | What it does |
| --- | --- |
| `index.html` | The demo status page. |
| `styles.css` | Its styles — mobile-first, one file, no framework. |
| `app.js` | Status page logic plus the single `CONFIG` object that points the page at your Worker. |
| `status.json` | Sample status data for the demo page (clearly labelled sample, not live checks). |
| `worker.js` | The Cloudflare Worker: cron checks, Telegram alerts, KV state, HTTP endpoints. The `SITES` list lives at the top of this file. |
| `wrangler.toml` | Worker configuration: name, KV binding, cron triggers. |
| `LICENSE` | MIT license. |
| `.gitignore` | Standard ignores. |
| `README.md` | This file. |

## Run it locally

No install, no build step.

- Double-click `index.html`, or
- serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

You will see the demo status page loaded with sample data and a yellow banner: "Demo — sample data. Set up the Worker (see README) to show your own sites live." (If your browser blocks reading `status.json` when the page is opened straight from disk — Chrome does — the page quietly uses an identical copy of the sample data embedded in `app.js`.)

## Customise it — the SITES list

The monitored sites live in ONE list at the top of `worker.js`. That is the only place you edit to add or remove a site:

```js
const SITES = [
  { name: "My Salon", url: "https://mysalon.example.com/" },
  { name: "Booking page", url: "https://mysalon.example.com/book", expectedStatus: 200, mustContain: "Book now", mustNotContain: ["Error", "Under Maintenance"] },
];
```

- `name` — shown in Telegram alerts and on the status page.
- `url` — the page to check.
- `expectedStatus` — optional; the HTTP status to expect (default `200`). A redirect that ends on the expected status counts as up.
- `mustContain` — optional; a short string that must appear in the page body (for example your business name). If the page loads but the string is missing, the check counts as DOWN — this catches "a page loads, but it is not really my page" failures such as hosting error pages. `mustNotContain` — optional; a string or array of error-page phrases (case-insensitive) that must NOT appear in the body, so a homepage returning HTTP 200 with an error page still counts as DOWN.N.

## Turn on real monitoring — set up the Worker in 15 minutes

You need a free Cloudflare account and a Telegram account. Nothing else.

1. **Create a Telegram bot.** Message [@BotFather](https://t.me/BotFather) in Telegram, send `/newbot`, follow the prompts, and copy the bot token.

2. **Get your chat id.** Send `/start` (any message) to your new bot, then open

   ```text
   https://api.telegram.org/bot<TOKEN>/getUpdates
   ```

   and copy the `chat.id` number from the reply. For a group chat: add the bot to the group, post one message in the group, then use the group's negative chat id.

3. **Create the KV namespace and deploy.** From this folder:

   ```bash
   npx wrangler kv namespace create STATUS_KV
   ```

   Copy the printed namespace `id` into `kv_namespaces` in `wrangler.toml`, replacing the placeholder. (If Wrangler asks you to log in first, run `npx wrangler login`.) Then:

   ```bash
   npx wrangler login
   npx wrangler secret put BOT_TOKEN     # paste the BotFather token
   npx wrangler secret put CHAT_ID       # paste the chat id
   npx wrangler secret put CHECK_SECRET  # invent a long random string; it guards the manual /check endpoint
   npx wrangler deploy
   ```

   Wrangler prints a URL like `https://site-uptime-alerts.<your-subdomain>.workers.dev`.

4. **Point the status page at it.** Paste that URL with `/status` added into `CONFIG.statusUrl` at the top of `app.js`, and re-upload the page (or set it in your GitHub Pages deploy).

5. **Test without waiting 10 minutes.** Open

   ```text
   https://<your-worker>.workers.dev/check?key=<CHECK_SECRET>
   ```

   It runs one check round immediately, and if a site is down you get the Telegram alert. Also open `/status` to see the stored state JSON.

6. **Lock it down.** The `/status` endpoint is public by design — it feeds the status page and contains no secrets, only check results. Do not put private or internal site URLs in the `SITES` list if you do not want them visible there.

## How it works

1. A Cloudflare cron trigger wakes the Worker every 10 minutes (and at 08:00 UTC for the daily summary).
2. The Worker fetches each site in the `SITES` list with a 10-second timeout and records the HTTP status, the response time, and whether the check passed.
3. The results are stored as one JSON object in Cloudflare KV.
4. The 2nd consecutive failure sends a DOWN alert to Telegram; the first success after a down period sends an UP alert with the total downtime. At 08:00 UTC a daily summary lands in the same chat.
5. The status page reads the Worker's `/status` endpoint and renders the cards and the 24-hour history dots (re-fetching every 60 seconds in live mode).

## Honest limits

- **Telegram only.** Alerts arrive in Telegram — no SMS, no email, no phone call.
- **A DOWN alert needs 2 failed checks in a row.** A real outage is therefore reported up to 20 minutes after it starts (two 10-minute intervals). A single failed check is recorded in the history but does not alert.
- **One location.** Checks run from Cloudflare's edge, one location per check — a site can look down from that one spot while it is fine elsewhere. This is not multi-region monitoring.
- **Response times are measured from Cloudflare's edge**, not from a visitor's location.
- **24 hours of history only.** The last 144 checks per site are kept; older history is dropped. There is no long-term uptime archive in this tool.
- **KV free tier: 1,000 writes a day** ([Cloudflare KV pricing](https://developers.cloudflare.com/kv/platform/pricing/)). One cron run writes once, so 10-minute checks use 144 writes/day — inside the free tier. Adding a second cron schedule or checking far more often could exceed it.
- **10-second timeout.** Each check is aborted after 10 seconds; a slow site that answers after 10 seconds counts as DOWN.
- **`/status` is public.** Anyone can read your check results. Do not monitor private or internal URLs with it.
- **The demo sites are real.** Vira Portfolio, Example and Wikipedia are real public sites used as the example list; replace them with your own sites.
- **It can only tell you, not fix.** The Worker cannot fix a site, restart a server, or tell you WHY a site is down — only that it did not answer. **No SSL expiry warning.** A Cloudflare Worker's `fetch` does not expose the TLS certificate or its expiry date, and a public CT-log lookup such as crt.sh is only an approximation: it can return a certificate that is not the one currently served, miss unlogged certificates, and is rate-limited, so this tool does not warn on SSL expiry rather than faking it; check expiry where the certificate is issued or renewed.enewed.e

## License

MIT — see [LICENSE](LICENSE).

## Donate

If this monitor saved you a monthly fee, you can support the work:
- TON: `UQAdlJHWw-2wkhmYEQDVb-bfsNdwKEFfF5T4MtuBSw5GJrdD`
- EVM: `0xf38cAF0757B611fD625cA2c392b24D79025D62c9`
Please confirm the coin and network before sending.
