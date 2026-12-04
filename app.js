/* site-uptime-alerts - status page logic.
 * Plain JavaScript: no dependencies, no third-party scripts, no tracking,
 * no cookies. The one CONFIG object below is all you edit to go live.
 *
 * How this page gets data:
 *   1. CONFIG.statusUrl set -> the page fetches your Worker's /status URL and
 *      re-fetches it every CONFIG.refreshSeconds seconds. A "Live" badge shows.
 *   2. CONFIG.statusUrl "" (the shipped default) -> demo mode: the page
 *      fetches status.json from this folder and shows the demo banner.
 *   3. If a fetch fails, the page says so and falls back to the sample data -
 *      first status.json, then the embedded copy below. Some browsers,
 *      notably Chrome, block fetch() on file:// pages, so the embedded copy
 *      keeps the demo working when you simply double-click index.html.
 */

/* ========================= CONFIG =========================
 * The one place you edit to point this page at your own Worker.
 * ========================================================== */
const CONFIG = {
  // Your deployed Worker's /status URL, for example:
  //   "https://site-uptime-alerts.your-subdomain.workers.dev/status"
  // Leave "" to run the demo with the sample data in status.json.
  statusUrl: "",

  // How often (in seconds) the page re-fetches the live status. Used only
  // when statusUrl is set. The Worker checks sites every 10 minutes, so
  // polling faster than once a minute adds nothing.
  refreshSeconds: 60,
};

/* Embedded copy of status.json, generated together with it by the same
 * script, so the two are identical. Used only when the page cannot fetch
 * status.json (e.g. index.html opened directly from disk in Chrome).
 * If you edit status.json by hand, update this copy too - or serve the
 * folder over HTTP (`python3 -m http.server 8000`) and status.json itself
 * will be used. */
const FALLBACK_SAMPLE = {
  "sample": true,
  "note": "Sample data for the demo status page — not live checks.",
  "generatedAt": "2026-12-04T06:58:48Z",
  "sites": [
    {
      "name": "Vira Portfolio",
      "url": "https://virabuilds.github.io/vira-portfolio/",
      "status": "up",
      "lastCheck": "2026-12-04T06:50:00Z",
      "lastStatusCode": 200,
      "lastResponseMs": 137,
      "consecutiveFailures": 0,
      "downSince": null,
      "uptime24h": 100.0,
      "history": [
        {"t": "2026-12-03T07:00:00Z", "ok": true, "ms": 172}, {"t": "2026-12-03T07:10:00Z", "ok": true, "ms": 111}, {"t": "2026-12-03T07:20:00Z", "ok": true, "ms": 155},
        {"t": "2026-12-03T07:30:00Z", "ok": true, "ms": 120}, {"t": "2026-12-03T07:40:00Z", "ok": true, "ms": 136}, {"t": "2026-12-03T07:50:00Z", "ok": true, "ms": 132},
        {"t": "2026-12-03T08:00:00Z", "ok": true, "ms": 122}, {"t": "2026-12-03T08:10:00Z", "ok": true, "ms": 177}, {"t": "2026-12-03T08:20:00Z", "ok": true, "ms": 181},
        {"t": "2026-12-03T08:30:00Z", "ok": true, "ms": 136}, {"t": "2026-12-03T08:40:00Z", "ok": true, "ms": 157}, {"t": "2026-12-03T08:50:00Z", "ok": true, "ms": 132},
        {"t": "2026-12-03T09:00:00Z", "ok": true, "ms": 180}, {"t": "2026-12-03T09:10:00Z", "ok": true, "ms": 152}, {"t": "2026-12-03T09:20:00Z", "ok": true, "ms": 112},
        {"t": "2026-12-03T09:30:00Z", "ok": true, "ms": 157}, {"t": "2026-12-03T09:40:00Z", "ok": true, "ms": 190}, {"t": "2026-12-03T09:50:00Z", "ok": true, "ms": 119},
        {"t": "2026-12-03T10:00:00Z", "ok": true, "ms": 185}, {"t": "2026-12-03T10:10:00Z", "ok": true, "ms": 157}, {"t": "2026-12-03T10:20:00Z", "ok": true, "ms": 133},
        {"t": "2026-12-03T10:30:00Z", "ok": true, "ms": 158}, {"t": "2026-12-03T10:40:00Z", "ok": true, "ms": 185}, {"t": "2026-12-03T10:50:00Z", "ok": true, "ms": 111},
        {"t": "2026-12-03T11:00:00Z", "ok": true, "ms": 169}, {"t": "2026-12-03T11:10:00Z", "ok": true, "ms": 174}, {"t": "2026-12-03T11:20:00Z", "ok": true, "ms": 180},
        {"t": "2026-12-03T11:30:00Z", "ok": true, "ms": 161}, {"t": "2026-12-03T11:40:00Z", "ok": true, "ms": 135}, {"t": "2026-12-03T11:50:00Z", "ok": true, "ms": 110},
        {"t": "2026-12-03T12:00:00Z", "ok": true, "ms": 182}, {"t": "2026-12-03T12:10:00Z", "ok": true, "ms": 147}, {"t": "2026-12-03T12:20:00Z", "ok": true, "ms": 144},
        {"t": "2026-12-03T12:30:00Z", "ok": true, "ms": 130}, {"t": "2026-12-03T12:40:00Z", "ok": true, "ms": 173}, {"t": "2026-12-03T12:50:00Z", "ok": true, "ms": 115},
        {"t": "2026-12-03T13:00:00Z", "ok": true, "ms": 183}, {"t": "2026-12-03T13:10:00Z", "ok": true, "ms": 135}, {"t": "2026-12-03T13:20:00Z", "ok": true, "ms": 120},
        {"t": "2026-12-03T13:30:00Z", "ok": true, "ms": 112}, {"t": "2026-12-03T13:40:00Z", "ok": true, "ms": 143}, {"t": "2026-12-03T13:50:00Z", "ok": true, "ms": 183},
        {"t": "2026-12-03T14:00:00Z", "ok": true, "ms": 185}, {"t": "2026-12-03T14:10:00Z", "ok": true, "ms": 134}, {"t": "2026-12-03T14:20:00Z", "ok": true, "ms": 159},
        {"t": "2026-12-03T14:30:00Z", "ok": true, "ms": 135}, {"t": "2026-12-03T14:40:00Z", "ok": true, "ms": 187}, {"t": "2026-12-03T14:50:00Z", "ok": true, "ms": 179},
        {"t": "2026-12-03T15:00:00Z", "ok": true, "ms": 138}, {"t": "2026-12-03T15:10:00Z", "ok": true, "ms": 126}, {"t": "2026-12-03T15:20:00Z", "ok": true, "ms": 111},
        {"t": "2026-12-03T15:30:00Z", "ok": true, "ms": 118}, {"t": "2026-12-03T15:40:00Z", "ok": true, "ms": 116}, {"t": "2026-12-03T15:50:00Z", "ok": true, "ms": 167},
        {"t": "2026-12-03T16:00:00Z", "ok": true, "ms": 140}, {"t": "2026-12-03T16:10:00Z", "ok": true, "ms": 139}, {"t": "2026-12-03T16:20:00Z", "ok": true, "ms": 171},
        {"t": "2026-12-03T16:30:00Z", "ok": true, "ms": 145}, {"t": "2026-12-03T16:40:00Z", "ok": true, "ms": 188}, {"t": "2026-12-03T16:50:00Z", "ok": true, "ms": 172},
        {"t": "2026-12-03T17:00:00Z", "ok": true, "ms": 130}, {"t": "2026-12-03T17:10:00Z", "ok": true, "ms": 110}, {"t": "2026-12-03T17:20:00Z", "ok": true, "ms": 139},
        {"t": "2026-12-03T17:30:00Z", "ok": true, "ms": 155}, {"t": "2026-12-03T17:40:00Z", "ok": true, "ms": 133}, {"t": "2026-12-03T17:50:00Z", "ok": true, "ms": 175},
        {"t": "2026-12-03T18:00:00Z", "ok": true, "ms": 152}, {"t": "2026-12-03T18:10:00Z", "ok": true, "ms": 133}, {"t": "2026-12-03T18:20:00Z", "ok": true, "ms": 140},
        {"t": "2026-12-03T18:30:00Z", "ok": true, "ms": 125}, {"t": "2026-12-03T18:40:00Z", "ok": true, "ms": 114}, {"t": "2026-12-03T18:50:00Z", "ok": true, "ms": 185},
        {"t": "2026-12-03T19:00:00Z", "ok": true, "ms": 122}, {"t": "2026-12-03T19:10:00Z", "ok": true, "ms": 155}, {"t": "2026-12-03T19:20:00Z", "ok": true, "ms": 190},
        {"t": "2026-12-03T19:30:00Z", "ok": true, "ms": 189}, {"t": "2026-12-03T19:40:00Z", "ok": true, "ms": 127}, {"t": "2026-12-03T19:50:00Z", "ok": true, "ms": 190},
        {"t": "2026-12-03T20:00:00Z", "ok": true, "ms": 116}, {"t": "2026-12-03T20:10:00Z", "ok": true, "ms": 170}, {"t": "2026-12-03T20:20:00Z", "ok": true, "ms": 149},
        {"t": "2026-12-03T20:30:00Z", "ok": true, "ms": 184}, {"t": "2026-12-03T20:40:00Z", "ok": true, "ms": 181}, {"t": "2026-12-03T20:50:00Z", "ok": true, "ms": 184},
        {"t": "2026-12-03T21:00:00Z", "ok": true, "ms": 175}, {"t": "2026-12-03T21:10:00Z", "ok": true, "ms": 140}, {"t": "2026-12-03T21:20:00Z", "ok": true, "ms": 113},
        {"t": "2026-12-03T21:30:00Z", "ok": true, "ms": 145}, {"t": "2026-12-03T21:40:00Z", "ok": true, "ms": 139}, {"t": "2026-12-03T21:50:00Z", "ok": true, "ms": 136},
        {"t": "2026-12-03T22:00:00Z", "ok": true, "ms": 162}, {"t": "2026-12-03T22:10:00Z", "ok": true, "ms": 144}, {"t": "2026-12-03T22:20:00Z", "ok": true, "ms": 181},
        {"t": "2026-12-03T22:30:00Z", "ok": true, "ms": 183}, {"t": "2026-12-03T22:40:00Z", "ok": true, "ms": 141}, {"t": "2026-12-03T22:50:00Z", "ok": true, "ms": 162},
        {"t": "2026-12-03T23:00:00Z", "ok": true, "ms": 145}, {"t": "2026-12-03T23:10:00Z", "ok": true, "ms": 141}, {"t": "2026-12-03T23:20:00Z", "ok": true, "ms": 131},
        {"t": "2026-12-03T23:30:00Z", "ok": true, "ms": 133}, {"t": "2026-12-03T23:40:00Z", "ok": true, "ms": 116}, {"t": "2026-12-03T23:50:00Z", "ok": true, "ms": 163},
        {"t": "2026-12-04T00:00:00Z", "ok": true, "ms": 124}, {"t": "2026-12-04T00:10:00Z", "ok": true, "ms": 175}, {"t": "2026-12-04T00:20:00Z", "ok": true, "ms": 159},
        {"t": "2026-12-04T00:30:00Z", "ok": true, "ms": 153}, {"t": "2026-12-04T00:40:00Z", "ok": true, "ms": 149}, {"t": "2026-12-04T00:50:00Z", "ok": true, "ms": 146},
        {"t": "2026-12-04T01:00:00Z", "ok": true, "ms": 168}, {"t": "2026-12-04T01:10:00Z", "ok": true, "ms": 189}, {"t": "2026-12-04T01:20:00Z", "ok": true, "ms": 119},
        {"t": "2026-12-04T01:30:00Z", "ok": true, "ms": 190}, {"t": "2026-12-04T01:40:00Z", "ok": true, "ms": 122}, {"t": "2026-12-04T01:50:00Z", "ok": true, "ms": 181},
        {"t": "2026-12-04T02:00:00Z", "ok": true, "ms": 162}, {"t": "2026-12-04T02:10:00Z", "ok": true, "ms": 158}, {"t": "2026-12-04T02:20:00Z", "ok": true, "ms": 155},
        {"t": "2026-12-04T02:30:00Z", "ok": true, "ms": 165}, {"t": "2026-12-04T02:40:00Z", "ok": true, "ms": 142}, {"t": "2026-12-04T02:50:00Z", "ok": true, "ms": 163},
        {"t": "2026-12-04T03:00:00Z", "ok": true, "ms": 166}, {"t": "2026-12-04T03:10:00Z", "ok": true, "ms": 164}, {"t": "2026-12-04T03:20:00Z", "ok": true, "ms": 154},
        {"t": "2026-12-04T03:30:00Z", "ok": true, "ms": 119}, {"t": "2026-12-04T03:40:00Z", "ok": true, "ms": 173}, {"t": "2026-12-04T03:50:00Z", "ok": true, "ms": 189},
        {"t": "2026-12-04T04:00:00Z", "ok": true, "ms": 151}, {"t": "2026-12-04T04:10:00Z", "ok": true, "ms": 163}, {"t": "2026-12-04T04:20:00Z", "ok": true, "ms": 189},
        {"t": "2026-12-04T04:30:00Z", "ok": true, "ms": 111}, {"t": "2026-12-04T04:40:00Z", "ok": true, "ms": 150}, {"t": "2026-12-04T04:50:00Z", "ok": true, "ms": 118},
        {"t": "2026-12-04T05:00:00Z", "ok": true, "ms": 128}, {"t": "2026-12-04T05:10:00Z", "ok": true, "ms": 149}, {"t": "2026-12-04T05:20:00Z", "ok": true, "ms": 138},
        {"t": "2026-12-04T05:30:00Z", "ok": true, "ms": 131}, {"t": "2026-12-04T05:40:00Z", "ok": true, "ms": 167}, {"t": "2026-12-04T05:50:00Z", "ok": true, "ms": 112},
        {"t": "2026-12-04T06:00:00Z", "ok": true, "ms": 176}, {"t": "2026-12-04T06:10:00Z", "ok": true, "ms": 137}, {"t": "2026-12-04T06:20:00Z", "ok": true, "ms": 173},
        {"t": "2026-12-04T06:30:00Z", "ok": true, "ms": 181}, {"t": "2026-12-04T06:40:00Z", "ok": true, "ms": 155}, {"t": "2026-12-04T06:50:00Z", "ok": true, "ms": 137}
      ]
    },
    {
      "name": "Example",
      "url": "https://example.com/",
      "status": "up",
      "lastCheck": "2026-12-04T06:50:00Z",
      "lastStatusCode": 200,
      "lastResponseMs": 106,
      "consecutiveFailures": 0,
      "downSince": null,
      "uptime24h": 99.3,
      "history": [
        {"t": "2026-12-03T07:00:00Z", "ok": true, "ms": 94}, {"t": "2026-12-03T07:10:00Z", "ok": true, "ms": 137}, {"t": "2026-12-03T07:20:00Z", "ok": true, "ms": 128},
        {"t": "2026-12-03T07:30:00Z", "ok": true, "ms": 86}, {"t": "2026-12-03T07:40:00Z", "ok": true, "ms": 134}, {"t": "2026-12-03T07:50:00Z", "ok": true, "ms": 144},
        {"t": "2026-12-03T08:00:00Z", "ok": true, "ms": 109}, {"t": "2026-12-03T08:10:00Z", "ok": true, "ms": 105}, {"t": "2026-12-03T08:20:00Z", "ok": true, "ms": 99},
        {"t": "2026-12-03T08:30:00Z", "ok": true, "ms": 90}, {"t": "2026-12-03T08:40:00Z", "ok": true, "ms": 114}, {"t": "2026-12-03T08:50:00Z", "ok": true, "ms": 139},
        {"t": "2026-12-03T09:00:00Z", "ok": true, "ms": 125}, {"t": "2026-12-03T09:10:00Z", "ok": true, "ms": 148}, {"t": "2026-12-03T09:20:00Z", "ok": true, "ms": 88},
        {"t": "2026-12-03T09:30:00Z", "ok": true, "ms": 96}, {"t": "2026-12-03T09:40:00Z", "ok": true, "ms": 92}, {"t": "2026-12-03T09:50:00Z", "ok": true, "ms": 100},
        {"t": "2026-12-03T10:00:00Z", "ok": true, "ms": 113}, {"t": "2026-12-03T10:10:00Z", "ok": true, "ms": 123}, {"t": "2026-12-03T10:20:00Z", "ok": true, "ms": 89},
        {"t": "2026-12-03T10:30:00Z", "ok": true, "ms": 118}, {"t": "2026-12-03T10:40:00Z", "ok": true, "ms": 133}, {"t": "2026-12-03T10:50:00Z", "ok": true, "ms": 142},
        {"t": "2026-12-03T11:00:00Z", "ok": true, "ms": 146}, {"t": "2026-12-03T11:10:00Z", "ok": true, "ms": 145}, {"t": "2026-12-03T11:20:00Z", "ok": true, "ms": 123},
        {"t": "2026-12-03T11:30:00Z", "ok": true, "ms": 87}, {"t": "2026-12-03T11:40:00Z", "ok": true, "ms": 94}, {"t": "2026-12-03T11:50:00Z", "ok": true, "ms": 118},
        {"t": "2026-12-03T12:00:00Z", "ok": true, "ms": 98}, {"t": "2026-12-03T12:10:00Z", "ok": true, "ms": 91}, {"t": "2026-12-03T12:20:00Z", "ok": true, "ms": 96},
        {"t": "2026-12-03T12:30:00Z", "ok": true, "ms": 118}, {"t": "2026-12-03T12:40:00Z", "ok": true, "ms": 113}, {"t": "2026-12-03T12:50:00Z", "ok": true, "ms": 127},
        {"t": "2026-12-03T13:00:00Z", "ok": true, "ms": 130}, {"t": "2026-12-03T13:10:00Z", "ok": true, "ms": 104}, {"t": "2026-12-03T13:20:00Z", "ok": true, "ms": 107},
        {"t": "2026-12-03T13:30:00Z", "ok": true, "ms": 119}, {"t": "2026-12-03T13:40:00Z", "ok": true, "ms": 88}, {"t": "2026-12-03T13:50:00Z", "ok": true, "ms": 139},
        {"t": "2026-12-03T14:00:00Z", "ok": true, "ms": 133}, {"t": "2026-12-03T14:10:00Z", "ok": true, "ms": 145}, {"t": "2026-12-03T14:20:00Z", "ok": true, "ms": 117},
        {"t": "2026-12-03T14:30:00Z", "ok": true, "ms": 89}, {"t": "2026-12-03T14:40:00Z", "ok": true, "ms": 146}, {"t": "2026-12-03T14:50:00Z", "ok": true, "ms": 110},
        {"t": "2026-12-03T15:00:00Z", "ok": true, "ms": 90}, {"t": "2026-12-03T15:10:00Z", "ok": true, "ms": 120}, {"t": "2026-12-03T15:20:00Z", "ok": true, "ms": 93},
        {"t": "2026-12-03T15:30:00Z", "ok": true, "ms": 90}, {"t": "2026-12-03T15:40:00Z", "ok": true, "ms": 91}, {"t": "2026-12-03T15:50:00Z", "ok": true, "ms": 95},
        {"t": "2026-12-03T16:00:00Z", "ok": true, "ms": 124}, {"t": "2026-12-03T16:10:00Z", "ok": true, "ms": 93}, {"t": "2026-12-03T16:20:00Z", "ok": true, "ms": 85},
        {"t": "2026-12-03T16:30:00Z", "ok": true, "ms": 104}, {"t": "2026-12-03T16:40:00Z", "ok": true, "ms": 130}, {"t": "2026-12-03T16:50:00Z", "ok": true, "ms": 120},
        {"t": "2026-12-03T17:00:00Z", "ok": true, "ms": 144}, {"t": "2026-12-03T17:10:00Z", "ok": true, "ms": 144}, {"t": "2026-12-03T17:20:00Z", "ok": true, "ms": 135},
        {"t": "2026-12-03T17:30:00Z", "ok": true, "ms": 137}, {"t": "2026-12-03T17:40:00Z", "ok": true, "ms": 150}, {"t": "2026-12-03T17:50:00Z", "ok": true, "ms": 130},
        {"t": "2026-12-03T18:00:00Z", "ok": true, "ms": 90}, {"t": "2026-12-03T18:10:00Z", "ok": true, "ms": 125}, {"t": "2026-12-03T18:20:00Z", "ok": true, "ms": 93},
        {"t": "2026-12-03T18:30:00Z", "ok": true, "ms": 127}, {"t": "2026-12-03T18:40:00Z", "ok": true, "ms": 95}, {"t": "2026-12-03T18:50:00Z", "ok": true, "ms": 136},
        {"t": "2026-12-03T19:00:00Z", "ok": true, "ms": 136}, {"t": "2026-12-03T19:10:00Z", "ok": true, "ms": 92}, {"t": "2026-12-03T19:20:00Z", "ok": true, "ms": 129},
        {"t": "2026-12-03T19:30:00Z", "ok": true, "ms": 145}, {"t": "2026-12-03T19:40:00Z", "ok": true, "ms": 88}, {"t": "2026-12-03T19:50:00Z", "ok": true, "ms": 132},
        {"t": "2026-12-03T20:00:00Z", "ok": true, "ms": 132}, {"t": "2026-12-03T20:10:00Z", "ok": true, "ms": 119}, {"t": "2026-12-03T20:20:00Z", "ok": true, "ms": 90},
        {"t": "2026-12-03T20:30:00Z", "ok": true, "ms": 110}, {"t": "2026-12-03T20:40:00Z", "ok": true, "ms": 115}, {"t": "2026-12-03T20:50:00Z", "ok": true, "ms": 111},
        {"t": "2026-12-03T21:00:00Z", "ok": true, "ms": 150}, {"t": "2026-12-03T21:10:00Z", "ok": true, "ms": 112}, {"t": "2026-12-03T21:20:00Z", "ok": true, "ms": 101},
        {"t": "2026-12-03T21:30:00Z", "ok": true, "ms": 102}, {"t": "2026-12-03T21:40:00Z", "ok": true, "ms": 128}, {"t": "2026-12-03T21:50:00Z", "ok": true, "ms": 129},
        {"t": "2026-12-03T22:00:00Z", "ok": true, "ms": 95}, {"t": "2026-12-03T22:10:00Z", "ok": true, "ms": 101}, {"t": "2026-12-03T22:20:00Z", "ok": true, "ms": 122},
        {"t": "2026-12-03T22:30:00Z", "ok": true, "ms": 89}, {"t": "2026-12-03T22:40:00Z", "ok": true, "ms": 117}, {"t": "2026-12-03T22:50:00Z", "ok": true, "ms": 131},
        {"t": "2026-12-03T23:00:00Z", "ok": true, "ms": 92}, {"t": "2026-12-03T23:10:00Z", "ok": true, "ms": 144}, {"t": "2026-12-03T23:20:00Z", "ok": true, "ms": 133},
        {"t": "2026-12-03T23:30:00Z", "ok": true, "ms": 99}, {"t": "2026-12-03T23:40:00Z", "ok": true, "ms": 100}, {"t": "2026-12-03T23:50:00Z", "ok": true, "ms": 94},
        {"t": "2026-12-04T00:00:00Z", "ok": true, "ms": 117}, {"t": "2026-12-04T00:10:00Z", "ok": true, "ms": 91}, {"t": "2026-12-04T00:20:00Z", "ok": true, "ms": 131},
        {"t": "2026-12-04T00:30:00Z", "ok": true, "ms": 115}, {"t": "2026-12-04T00:40:00Z", "ok": true, "ms": 142}, {"t": "2026-12-04T00:50:00Z", "ok": true, "ms": 92},
        {"t": "2026-12-04T01:00:00Z", "ok": true, "ms": 121}, {"t": "2026-12-04T01:10:00Z", "ok": true, "ms": 106}, {"t": "2026-12-04T01:20:00Z", "ok": true, "ms": 118},
        {"t": "2026-12-04T01:30:00Z", "ok": true, "ms": 143}, {"t": "2026-12-04T01:40:00Z", "ok": true, "ms": 134}, {"t": "2026-12-04T01:50:00Z", "ok": true, "ms": 123},
        {"t": "2026-12-04T02:00:00Z", "ok": true, "ms": 125}, {"t": "2026-12-04T02:10:00Z", "ok": true, "ms": 130}, {"t": "2026-12-04T02:20:00Z", "ok": true, "ms": 88},
        {"t": "2026-12-04T02:30:00Z", "ok": true, "ms": 95}, {"t": "2026-12-04T02:40:00Z", "ok": true, "ms": 90}, {"t": "2026-12-04T02:50:00Z", "ok": true, "ms": 122},
        {"t": "2026-12-04T03:00:00Z", "ok": true, "ms": 112}, {"t": "2026-12-04T03:10:00Z", "ok": true, "ms": 127}, {"t": "2026-12-04T03:20:00Z", "ok": true, "ms": 131},
        {"t": "2026-12-04T03:30:00Z", "ok": false, "ms": null}, {"t": "2026-12-04T03:40:00Z", "ok": true, "ms": 123}, {"t": "2026-12-04T03:50:00Z", "ok": true, "ms": 89},
        {"t": "2026-12-04T04:00:00Z", "ok": true, "ms": 95}, {"t": "2026-12-04T04:10:00Z", "ok": true, "ms": 107}, {"t": "2026-12-04T04:20:00Z", "ok": true, "ms": 105},
        {"t": "2026-12-04T04:30:00Z", "ok": true, "ms": 95}, {"t": "2026-12-04T04:40:00Z", "ok": true, "ms": 114}, {"t": "2026-12-04T04:50:00Z", "ok": true, "ms": 136},
        {"t": "2026-12-04T05:00:00Z", "ok": true, "ms": 147}, {"t": "2026-12-04T05:10:00Z", "ok": true, "ms": 101}, {"t": "2026-12-04T05:20:00Z", "ok": true, "ms": 117},
        {"t": "2026-12-04T05:30:00Z", "ok": true, "ms": 104}, {"t": "2026-12-04T05:40:00Z", "ok": true, "ms": 107}, {"t": "2026-12-04T05:50:00Z", "ok": true, "ms": 149},
        {"t": "2026-12-04T06:00:00Z", "ok": true, "ms": 94}, {"t": "2026-12-04T06:10:00Z", "ok": true, "ms": 150}, {"t": "2026-12-04T06:20:00Z", "ok": true, "ms": 109},
        {"t": "2026-12-04T06:30:00Z", "ok": true, "ms": 87}, {"t": "2026-12-04T06:40:00Z", "ok": true, "ms": 96}, {"t": "2026-12-04T06:50:00Z", "ok": true, "ms": 106}
      ]
    },
    {
      "name": "Wikipedia",
      "url": "https://www.wikipedia.org/",
      "status": "up",
      "lastCheck": "2026-12-04T06:50:00Z",
      "lastStatusCode": 200,
      "lastResponseMs": 196,
      "consecutiveFailures": 0,
      "downSince": null,
      "uptime24h": 100.0,
      "history": [
        {"t": "2026-12-03T07:00:00Z", "ok": true, "ms": 215}, {"t": "2026-12-03T07:10:00Z", "ok": true, "ms": 201}, {"t": "2026-12-03T07:20:00Z", "ok": true, "ms": 327},
        {"t": "2026-12-03T07:30:00Z", "ok": true, "ms": 292}, {"t": "2026-12-03T07:40:00Z", "ok": true, "ms": 321}, {"t": "2026-12-03T07:50:00Z", "ok": true, "ms": 323},
        {"t": "2026-12-03T08:00:00Z", "ok": true, "ms": 285}, {"t": "2026-12-03T08:10:00Z", "ok": true, "ms": 270}, {"t": "2026-12-03T08:20:00Z", "ok": true, "ms": 255},
        {"t": "2026-12-03T08:30:00Z", "ok": true, "ms": 333}, {"t": "2026-12-03T08:40:00Z", "ok": true, "ms": 310}, {"t": "2026-12-03T08:50:00Z", "ok": true, "ms": 184},
        {"t": "2026-12-03T09:00:00Z", "ok": true, "ms": 245}, {"t": "2026-12-03T09:10:00Z", "ok": true, "ms": 348}, {"t": "2026-12-03T09:20:00Z", "ok": true, "ms": 180},
        {"t": "2026-12-03T09:30:00Z", "ok": true, "ms": 280}, {"t": "2026-12-03T09:40:00Z", "ok": true, "ms": 308}, {"t": "2026-12-03T09:50:00Z", "ok": true, "ms": 367},
        {"t": "2026-12-03T10:00:00Z", "ok": true, "ms": 284}, {"t": "2026-12-03T10:10:00Z", "ok": true, "ms": 344}, {"t": "2026-12-03T10:20:00Z", "ok": true, "ms": 370},
        {"t": "2026-12-03T10:30:00Z", "ok": true, "ms": 306}, {"t": "2026-12-03T10:40:00Z", "ok": true, "ms": 348}, {"t": "2026-12-03T10:50:00Z", "ok": true, "ms": 215},
        {"t": "2026-12-03T11:00:00Z", "ok": true, "ms": 275}, {"t": "2026-12-03T11:10:00Z", "ok": true, "ms": 179}, {"t": "2026-12-03T11:20:00Z", "ok": true, "ms": 274},
        {"t": "2026-12-03T11:30:00Z", "ok": true, "ms": 209}, {"t": "2026-12-03T11:40:00Z", "ok": true, "ms": 354}, {"t": "2026-12-03T11:50:00Z", "ok": true, "ms": 339},
        {"t": "2026-12-03T12:00:00Z", "ok": true, "ms": 275}, {"t": "2026-12-03T12:10:00Z", "ok": true, "ms": 174}, {"t": "2026-12-03T12:20:00Z", "ok": true, "ms": 208},
        {"t": "2026-12-03T12:30:00Z", "ok": true, "ms": 202}, {"t": "2026-12-03T12:40:00Z", "ok": true, "ms": 251}, {"t": "2026-12-03T12:50:00Z", "ok": true, "ms": 270},
        {"t": "2026-12-03T13:00:00Z", "ok": true, "ms": 202}, {"t": "2026-12-03T13:10:00Z", "ok": true, "ms": 192}, {"t": "2026-12-03T13:20:00Z", "ok": true, "ms": 315},
        {"t": "2026-12-03T13:30:00Z", "ok": true, "ms": 363}, {"t": "2026-12-03T13:40:00Z", "ok": true, "ms": 248}, {"t": "2026-12-03T13:50:00Z", "ok": true, "ms": 263},
        {"t": "2026-12-03T14:00:00Z", "ok": true, "ms": 224}, {"t": "2026-12-03T14:10:00Z", "ok": true, "ms": 312}, {"t": "2026-12-03T14:20:00Z", "ok": true, "ms": 299},
        {"t": "2026-12-03T14:30:00Z", "ok": true, "ms": 193}, {"t": "2026-12-03T14:40:00Z", "ok": true, "ms": 355}, {"t": "2026-12-03T14:50:00Z", "ok": true, "ms": 262},
        {"t": "2026-12-03T15:00:00Z", "ok": true, "ms": 276}, {"t": "2026-12-03T15:10:00Z", "ok": true, "ms": 281}, {"t": "2026-12-03T15:20:00Z", "ok": true, "ms": 243},
        {"t": "2026-12-03T15:30:00Z", "ok": true, "ms": 283}, {"t": "2026-12-03T15:40:00Z", "ok": true, "ms": 261}, {"t": "2026-12-03T15:50:00Z", "ok": true, "ms": 191},
        {"t": "2026-12-03T16:00:00Z", "ok": true, "ms": 330}, {"t": "2026-12-03T16:10:00Z", "ok": true, "ms": 372}, {"t": "2026-12-03T16:20:00Z", "ok": true, "ms": 377},
        {"t": "2026-12-03T16:30:00Z", "ok": true, "ms": 308}, {"t": "2026-12-03T16:40:00Z", "ok": true, "ms": 328}, {"t": "2026-12-03T16:50:00Z", "ok": true, "ms": 232},
        {"t": "2026-12-03T17:00:00Z", "ok": true, "ms": 253}, {"t": "2026-12-03T17:10:00Z", "ok": true, "ms": 373}, {"t": "2026-12-03T17:20:00Z", "ok": true, "ms": 180},
        {"t": "2026-12-03T17:30:00Z", "ok": true, "ms": 351}, {"t": "2026-12-03T17:40:00Z", "ok": true, "ms": 256}, {"t": "2026-12-03T17:50:00Z", "ok": true, "ms": 232},
        {"t": "2026-12-03T18:00:00Z", "ok": true, "ms": 319}, {"t": "2026-12-03T18:10:00Z", "ok": true, "ms": 269}, {"t": "2026-12-03T18:20:00Z", "ok": true, "ms": 220},
        {"t": "2026-12-03T18:30:00Z", "ok": true, "ms": 215}, {"t": "2026-12-03T18:40:00Z", "ok": true, "ms": 281}, {"t": "2026-12-03T18:50:00Z", "ok": true, "ms": 292},
        {"t": "2026-12-03T19:00:00Z", "ok": true, "ms": 293}, {"t": "2026-12-03T19:10:00Z", "ok": true, "ms": 282}, {"t": "2026-12-03T19:20:00Z", "ok": true, "ms": 194},
        {"t": "2026-12-03T19:30:00Z", "ok": true, "ms": 173}, {"t": "2026-12-03T19:40:00Z", "ok": true, "ms": 349}, {"t": "2026-12-03T19:50:00Z", "ok": true, "ms": 235},
        {"t": "2026-12-03T20:00:00Z", "ok": true, "ms": 344}, {"t": "2026-12-03T20:10:00Z", "ok": true, "ms": 369}, {"t": "2026-12-03T20:20:00Z", "ok": true, "ms": 207},
        {"t": "2026-12-03T20:30:00Z", "ok": true, "ms": 256}, {"t": "2026-12-03T20:40:00Z", "ok": true, "ms": 180}, {"t": "2026-12-03T20:50:00Z", "ok": true, "ms": 199},
        {"t": "2026-12-03T21:00:00Z", "ok": true, "ms": 240}, {"t": "2026-12-03T21:10:00Z", "ok": true, "ms": 329}, {"t": "2026-12-03T21:20:00Z", "ok": true, "ms": 270},
        {"t": "2026-12-03T21:30:00Z", "ok": true, "ms": 312}, {"t": "2026-12-03T21:40:00Z", "ok": true, "ms": 243}, {"t": "2026-12-03T21:50:00Z", "ok": true, "ms": 272},
        {"t": "2026-12-03T22:00:00Z", "ok": true, "ms": 263}, {"t": "2026-12-03T22:10:00Z", "ok": true, "ms": 332}, {"t": "2026-12-03T22:20:00Z", "ok": true, "ms": 363},
        {"t": "2026-12-03T22:30:00Z", "ok": true, "ms": 205}, {"t": "2026-12-03T22:40:00Z", "ok": true, "ms": 296}, {"t": "2026-12-03T22:50:00Z", "ok": true, "ms": 369},
        {"t": "2026-12-03T23:00:00Z", "ok": true, "ms": 379}, {"t": "2026-12-03T23:10:00Z", "ok": true, "ms": 197}, {"t": "2026-12-03T23:20:00Z", "ok": true, "ms": 198},
        {"t": "2026-12-03T23:30:00Z", "ok": true, "ms": 350}, {"t": "2026-12-03T23:40:00Z", "ok": true, "ms": 331}, {"t": "2026-12-03T23:50:00Z", "ok": true, "ms": 343},
        {"t": "2026-12-04T00:00:00Z", "ok": true, "ms": 199}, {"t": "2026-12-04T00:10:00Z", "ok": true, "ms": 249}, {"t": "2026-12-04T00:20:00Z", "ok": true, "ms": 289},
        {"t": "2026-12-04T00:30:00Z", "ok": true, "ms": 336}, {"t": "2026-12-04T00:40:00Z", "ok": true, "ms": 362}, {"t": "2026-12-04T00:50:00Z", "ok": true, "ms": 336},
        {"t": "2026-12-04T01:00:00Z", "ok": true, "ms": 280}, {"t": "2026-12-04T01:10:00Z", "ok": true, "ms": 287}, {"t": "2026-12-04T01:20:00Z", "ok": true, "ms": 267},
        {"t": "2026-12-04T01:30:00Z", "ok": true, "ms": 325}, {"t": "2026-12-04T01:40:00Z", "ok": true, "ms": 290}, {"t": "2026-12-04T01:50:00Z", "ok": true, "ms": 369},
        {"t": "2026-12-04T02:00:00Z", "ok": true, "ms": 196}, {"t": "2026-12-04T02:10:00Z", "ok": true, "ms": 329}, {"t": "2026-12-04T02:20:00Z", "ok": true, "ms": 252},
        {"t": "2026-12-04T02:30:00Z", "ok": true, "ms": 255}, {"t": "2026-12-04T02:40:00Z", "ok": true, "ms": 282}, {"t": "2026-12-04T02:50:00Z", "ok": true, "ms": 195},
        {"t": "2026-12-04T03:00:00Z", "ok": true, "ms": 199}, {"t": "2026-12-04T03:10:00Z", "ok": true, "ms": 200}, {"t": "2026-12-04T03:20:00Z", "ok": true, "ms": 211},
        {"t": "2026-12-04T03:30:00Z", "ok": true, "ms": 241}, {"t": "2026-12-04T03:40:00Z", "ok": true, "ms": 196}, {"t": "2026-12-04T03:50:00Z", "ok": true, "ms": 361},
        {"t": "2026-12-04T04:00:00Z", "ok": true, "ms": 356}, {"t": "2026-12-04T04:10:00Z", "ok": true, "ms": 339}, {"t": "2026-12-04T04:20:00Z", "ok": true, "ms": 211},
        {"t": "2026-12-04T04:30:00Z", "ok": true, "ms": 247}, {"t": "2026-12-04T04:40:00Z", "ok": true, "ms": 258}, {"t": "2026-12-04T04:50:00Z", "ok": true, "ms": 297},
        {"t": "2026-12-04T05:00:00Z", "ok": true, "ms": 345}, {"t": "2026-12-04T05:10:00Z", "ok": true, "ms": 281}, {"t": "2026-12-04T05:20:00Z", "ok": true, "ms": 299},
        {"t": "2026-12-04T05:30:00Z", "ok": true, "ms": 268}, {"t": "2026-12-04T05:40:00Z", "ok": true, "ms": 375}, {"t": "2026-12-04T05:50:00Z", "ok": true, "ms": 321},
        {"t": "2026-12-04T06:00:00Z", "ok": true, "ms": 326}, {"t": "2026-12-04T06:10:00Z", "ok": true, "ms": 380}, {"t": "2026-12-04T06:20:00Z", "ok": true, "ms": 370},
        {"t": "2026-12-04T06:30:00Z", "ok": true, "ms": 198}, {"t": "2026-12-04T06:40:00Z", "ok": true, "ms": 267}, {"t": "2026-12-04T06:50:00Z", "ok": true, "ms": 196}
      ]
    }
  ]
};

const TOTAL_DOTS = 144; // one check every 10 minutes = 24 hours of history
const STATUS_LABEL = { up: "UP", down: "DOWN", unknown: "UNKNOWN" };

const els = {
  bannerDemo: document.getElementById("mode-banner"),
  badgeLive: document.getElementById("mode-live"),
  loadError: document.getElementById("load-error"),
  lastUpdated: document.getElementById("last-updated"),
  cards: document.getElementById("cards"),
};

/* ---------------- fetching ---------------- */

function fetchJson(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 10000);
  return fetch(url, { signal: controller.signal, cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .finally(() => clearTimeout(timer));
}

async function loadSample() {
  try {
    return await fetchJson("status.json");
  } catch (err) {
    // file:// pages (Chrome among others) cannot fetch local files - use the
    // embedded copy of status.json so the demo still works.
    return FALLBACK_SAMPLE;
  }
}

function setMode(mode) {
  // mode: "demo" | "live" | "live-error"
  els.bannerDemo.classList.toggle("hidden", mode !== "demo");
  els.badgeLive.classList.toggle("hidden", mode !== "live");
  els.loadError.classList.toggle("hidden", mode !== "live-error");
}

async function loadStatus() {
  if (CONFIG.statusUrl) {
    try {
      const data = await fetchJson(CONFIG.statusUrl);
      if (!data || !Array.isArray(data.sites)) throw new Error("unexpected /status format");
      setMode("live");
      return data;
    } catch (err) {
      setMode("live-error");
      return await loadSample();
    }
  }
  setMode("demo");
  return await loadSample();
}

/* ---------------- rendering ---------------- */

function formatTime(iso) {
  if (!iso) return "\u2014";
  const date = new Date(iso);
  if (isNaN(date.getTime())) return String(iso);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function uptimeFromHistory(history) {
  if (!Array.isArray(history) || history.length === 0) return null;
  const okCount = history.filter((entry) => entry && entry.ok).length;
  return Math.round((okCount / history.length) * 1000) / 10;
}

function statCell(label, valueNode) {
  const cell = document.createElement("div");
  const dt = document.createElement("dt");
  dt.textContent = label;
  const dd = document.createElement("dd");
  dd.appendChild(valueNode);
  cell.appendChild(dt);
  cell.appendChild(dd);
  return cell;
}

function textNode(text, className) {
  const span = document.createElement("span");
  if (className) span.className = className;
  span.textContent = text;
  return span;
}

function buildDots(history) {
  const wrap = document.createDocumentFragment();
  let upCount = 0;
  let downCount = 0;
  // Grey slots go first: when the Worker has run fewer than 144 checks so
  // far, the missing checks are the oldest ones.
  const missing = Math.max(0, TOTAL_DOTS - history.length);
  for (let i = 0; i < missing; i++) {
    const dot = document.createElement("span");
    dot.className = "dot dot-none";
    wrap.appendChild(dot);
  }
  for (const entry of history) {
    const dot = document.createElement("span");
    if (entry && entry.ok) {
      dot.className = "dot dot-up";
      upCount++;
    } else {
      dot.className = "dot dot-down";
      downCount++;
    }
    wrap.appendChild(dot);
  }
  return { wrap: wrap, upCount: upCount, downCount: downCount };
}

function renderCard(site) {
  const status = site.status === "up" || site.status === "down" ? site.status : "unknown";
  const history = Array.isArray(site.history) ? site.history : [];

  const card = document.createElement("article");
  card.className = "card status-" + status;

  const head = document.createElement("div");
  head.className = "card-head";
  const name = document.createElement("h2");
  name.className = "site-name";
  name.textContent = site.name || "Unnamed site";
  const badge = document.createElement("span");
  badge.className = "badge badge-" + status;
  badge.textContent = STATUS_LABEL[status];
  head.appendChild(name);
  head.appendChild(badge);
  card.appendChild(head);

  const link = document.createElement("a");
  link.className = "site-url";
  link.href = site.url || "#";
  link.rel = "noopener";
  link.textContent = site.url || "";
  card.appendChild(link);

  const stats = document.createElement("dl");
  stats.className = "stats";
  stats.appendChild(statCell("Last check", textNode(formatTime(site.lastCheck))));
  const hasResponseMs = site.lastResponseMs !== null && site.lastResponseMs !== undefined;
  stats.appendChild(statCell("Response", textNode(hasResponseMs ? site.lastResponseMs + " ms" : "\u2014")));

  const uptime = typeof site.uptime24h === "number" ? site.uptime24h : uptimeFromHistory(history);
  const uptimeValue = document.createElement("span");
  if (uptime === null) {
    uptimeValue.className = "muted";
    uptimeValue.textContent = "no checks yet";
  } else {
    uptimeValue.textContent = uptime.toFixed(1) + "%";
    uptimeValue.appendChild(document.createElement("br"));
    uptimeValue.appendChild(textNode(history.length + "/" + TOTAL_DOTS + " checks", "muted small"));
  }
  stats.appendChild(statCell("Uptime (24h)", uptimeValue));
  card.appendChild(stats);

  if (history.length === 0) {
    const note = document.createElement("p");
    note.className = "muted small dots-empty";
    note.textContent = "No checks yet - dots appear here after the first checks run.";
    card.appendChild(note);
  } else {
    const dotsWrap = document.createElement("div");
    dotsWrap.className = "dots";
    const built = buildDots(history);
    dotsWrap.appendChild(built.wrap);
    dotsWrap.setAttribute("role", "img");
    dotsWrap.setAttribute(
      "aria-label",
      "Last " + history.length + " checks: " + built.upCount + " up, " + built.downCount + " down."
    );
    card.appendChild(dotsWrap);
  }

  return card;
}

function latestCheckIso(sites) {
  let latest = null;
  for (const site of sites) {
    if (site && site.lastCheck && (!latest || site.lastCheck > latest)) latest = site.lastCheck;
  }
  return latest;
}

function render(data) {
  const sites = Array.isArray(data.sites) ? data.sites : [];
  const cards = [];
  for (const site of sites) cards.push(renderCard(site));
  els.cards.replaceChildren.apply(els.cards, cards);

  const updatedIso = data.generatedAt || latestCheckIso(sites);
  els.lastUpdated.textContent = "Last updated: " + (updatedIso ? formatTime(updatedIso) : "\u2014");
}

/* ---------------- boot ---------------- */

async function refreshNow() {
  const data = await loadStatus();
  if (data && Array.isArray(data.sites)) render(data);
}

function scheduleNextRefresh() {
  if (!CONFIG.statusUrl) return; // demo data is static - nothing to re-fetch
  const seconds = Math.max(15, Number(CONFIG.refreshSeconds) || 60);
  setTimeout(async () => {
    try {
      await refreshNow();
    } catch (err) {
      console.error(err);
    }
    scheduleNextRefresh();
  }, seconds * 1000);
}

refreshNow()
  .catch((err) => {
    els.lastUpdated.textContent = "Could not load status data.";
    console.error(err);
  })
  .finally(scheduleNextRefresh);
