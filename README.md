# NextBus SG

A fast, mobile-first bus arrival checker for Singapore commuters. No frameworks, no build step — a single HTML file that works offline-ready via GitHub Pages.

---

## Features

- **Live arrivals** via LTA DataMall v3
- **GPS detection** — finds the 3 nearest bus stops automatically
- **Manual search** — enter any 5-digit bus stop code
- Colour-coded countdown badges (green / yellow / red)
- Occupancy load and bus type (Single / Double / Bendy) per service
- Auto-refreshes every 30 seconds; pauses when tab is hidden
- Dark mode optimised for outdoor readability

---

## Repo structure

```
/
├── index.html      ← the entire app
├── worker.js       ← Cloudflare Worker proxy (deploy separately)
└── README.md
```

---

## Setup

### 1. Get an LTA DataMall API key

Register at [datamall.lta.gov.sg](https://datamall.lta.gov.sg/content/datamall/en/request-for-api.html). Your key arrives by email, usually within one business day.

### 2. Deploy the Cloudflare Worker

The app never calls LTA directly from the browser — your API key would be exposed. Instead, a tiny Cloudflare Worker acts as a proxy that attaches the key server-side.

1. Sign up for a free [Cloudflare Workers](https://workers.cloudflare.com) account.
2. Create a new Worker and paste the contents of `worker.js`.
3. Go to **Settings → Variables & Secrets → Add secret**:
   - Name: `LTA_KEY`
   - Value: your LTA DataMall account key
4. Save and deploy. Your Worker URL will look like:
   ```
   https://sg-bus-proxy.YOUR-SUBDOMAIN.workers.dev
   ```

The free Cloudflare Workers plan allows **100,000 requests/day** — more than enough for personal use.

### 3. Wire up the Worker URL in `index.html`

Open `index.html` and find the configuration block near the top of the `<script>` tag:

```js
const PROXY_URL = ''; // ← e.g. 'https://sg-bus-proxy.YOUR-SUBDOMAIN.workers.dev'
```

Replace the empty string with your Worker URL. Commit and push.

### 4. Enable GitHub Pages

In your repo: **Settings → Pages → Deploy from branch** → select `main` / `root`.

Your app will be live at:
```
https://YOUR-USERNAME.github.io/REPO-NAME/
```

---

## Demo mode

If `PROXY_URL` is left empty, the app runs in **demo mode** with randomised mock arrivals. Useful for testing the UI without a live API key.

---

## Expanding the bus stop dataset (GPS search)

The app ships with ~30 major bus stops for GPS nearest-stop lookup. For full coverage across all ~5,000 Singapore stops:

1. Download `BusStops.zip` from the [LTA DataMall static datasets page](https://datamall.lta.gov.sg/content/datamall/en/static-data.html).
2. Parse the CSV into the following shape and replace the `BUS_STOPS` array in `index.html`:

```js
{ code: '83139', name: 'Tampines Int', road: 'Tampines Ave 5', lat: 1.35484, lon: 103.94388}
```

---

## License

MIT — personal use only.
