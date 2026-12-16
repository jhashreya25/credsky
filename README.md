# SkyCred

> Check the sky's credit score before you step out.

SkyCred is a responsive weather & lifestyle web app that turns live WeatherAPI.com data into a creative **sky status** with practical, actionable advice. Open the app and Mumbai's current weather loads automatically; search any city or tap a popular city chip to check the sky somewhere else.

**Live app:** https://credsky-xi.vercel.app

**Repository:** https://github.com/jhashreya25/credsky

---

## Features

- Automatic live weather for **Mumbai, India** on launch (no hardcoded values)
- **Cinematic atmosphere** that shifts with the live reading: day/night palette, sun or moon, drifting clouds, rain, snow, river fog and distant lightning for storms, with a calm neutral scene before data arrives
- **Temperature-led hero** with a custom hand-built SVG illustration for each condition family
- **Custom instruments** for the three key readings: a humidity arc gauge, a wind compass needle and a UV exposure scale, all animated with smooth count-ups
- **Global city search** (Search button or Enter key, case-insensitive, whitespace-trimmed, empty input blocked)
- **Popular city chips**: Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad, New York, London — the current city gets a gold highlight and checkmark
- **Location details**: city, region, country and local date/time from the API response
- Current temperature (°C, supports negatives), condition text, feels-like temperature, last-updated time
- **Smart Weather Status**: editorial verdict block with recommendation, recalculated on every data change; hazards take precedence and multiple warnings display together
- **Designed loading skeleton**, timeout handling, error panel, retry option, and honest empty states for missing readings ("Data unavailable", never zero)
- **Race-safe**: rapidly searching multiple cities shows only the latest requested city; duplicate in-flight requests are prevented; stale city data is cleared as soon as a new request starts
- **Secure**: WeatherAPI key lives only in server-side environment variables (`WEATHER_API_KEY`) behind `/api/weather`; never shipped to the browser
- **Analytics events** via GA4 / `dataLayer` (optional, no personal data or credentials)
- Responsive from 320px up, keyboard accessible, reduced-motion aware

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite |
| Styling | Tailwind CSS 3 |
| Icons | [Lucide](https://lucide.dev/) (`lucide-react`) + custom SVG instruments & illustrations |
| Motion | CSS keyframes, Web Animations via `requestAnimationFrame`, `prefers-reduced-motion` support |
| Backend | Vercel Serverless Function (`api/weather.js`) |
| Weather data | [WeatherAPI.com](https://www.weatherapi.com/) `/v1/current.json` |
| Hosting | Vercel |
| Analytics | Google Analytics 4 (optional) |
| Quality | Node test runner, ESLint 10 (flat config) |

## Project structure

```
credsky/
├── api/
│   └── weather.js          # Vercel serverless function: GET /api/weather?city=Mumbai
├── server/
│   └── weather.js          # Server-side WeatherAPI client, validation, error mapping
├── src/
│   ├── components/
│   │   ├── TopBar.jsx          # Wordmark, local clock and request-phase indicator
│   │   ├── SearchBar.jsx       # City search with inline validation
│   │   ├── CityChips.jsx       # Popular cities with active highlight
│   │   ├── SkyScene.jsx        # Dynamic sky: palette, sun/moon, stars, clouds, rain, snow, fog, lightning
│   │   ├── WeatherStage.jsx    # Live reading layout: hero, status, instruments
│   │   ├── ConditionArt.jsx    # Hand-built SVG condition illustrations
│   │   ├── Verdict.jsx         # Sky status + additional advisories
│   │   ├── InstrumentConsole.jsx # Humidity, wind and UV readings
│   │   ├── HumidityGauge.jsx   # Custom arc gauge
│   │   ├── WindCompass.jsx     # Custom compass needle
│   │   ├── UvScale.jsx         # WHO UV exposure bands
│   │   ├── WeatherSkeleton.jsx # Shimmer loading state
│   │   ├── ErrorPanel.jsx      # Error state + retry
│   │   └── StatusIcon.jsx      # Status → Lucide icon map
│   ├── lib/
│   │   ├── api.js              # Browser → /api/weather client
│   │   ├── analytics.js        # GA4 / dataLayer event tracking
│   │   ├── cities.js           # Default + popular city list
│   │   ├── format.js           # Display formatters (temp, wind, compass, UV, local time)
│   │   ├── hooks.js            # Reduced-motion hook + count-up animation
│   │   ├── skyScene.js         # Condition → scene family/period mapping
│   │   └── weatherStatus.js    # Smart Weather Status rules (documented, unit-tested)
│   ├── App.jsx                 # Dashboard state, request orchestration, race handling
│   ├── main.jsx
│   └── index.css               # Atmosphere, instruments, keyframes, reduced-motion rules
├── tests/weather.test.js       # Node test runner: status rules, formatters, scenes, sanitizer
├── eslint.config.js            # ESLint flat config
├── vite.config.js              # Also mounts /api/weather in `vite dev`
├── vercel.json             # Build + security headers
├── .env.example            # Placeholder environment variables
└── .gitignore              # Excludes .env*, node_modules, dist, .vercel
```

## Getting started (local development)

### 1. Requirements

- Node.js 20+ (tested on Node 22)
- A free [WeatherAPI.com](https://www.weatherapi.com/signup.aspx) API key

### 2. Install

```bash
npm install
```

### 3. Configure environment

Copy `.env.example` to `.env` and add your key:

```env
WEATHER_API_KEY=your_weatherapi_key_here
# optional
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

`.env` is git-ignored and must never be committed.

### 4. Run

```bash
npm run dev
```

Open <http://localhost:5173>. During `vite dev`, the same `server/weather.js` logic as the production function is served at `/api/weather` by a small Vite middleware, so the key stays server-side.

### 5. Test & build

```bash
npm run lint      # ESLint (flat config)
npm test          # 14 unit tests: status rules, formatters, scene mapping, sanitizer
npm run build     # production build → dist/
npm run preview   # preview the production build (API needs `vercel dev`)
```

## API

### `GET /api/weather?city=<name>`

Serverless proxy (Vercel function) that calls:

```
https://api.weatherapi.com/v1/current.json?key=WEATHER_API_KEY&q=<city>&aqi=no
```

Success (`200`):

```json
{
  "location": { "name": "Mumbai", "region": "Maharashtra", "country": "India", "localtime": "2026-12-17 02:31" },
  "current": {
    "temp_c": 22.4,
    "feelslike_c": 22.4,
    "humidity": 68,
    "wind_kph": 9.4,
    "wind_deg": 247,
    "wind_dir": "WSW",
    "uv": 0,
    "is_day": 0,
    "precip_mm": 0,
    "last_updated": "2026-12-17 02:15",
    "condition": { "text": "Clear", "code": 1000, "icon": "https://cdn.weatherapi.com/weather/64x64/night/113.png" }
  },
  "source": "WeatherAPI.com"
}
```

Missing fields are returned as `null` — never fabricated as `0`.

Errors return `{ "error": { "code": "...", "message": "..." } }`:

| Scenario | HTTP | `code` | User-facing message |
|---|---|---|---|
| Empty city | 400 | `city_required` | Please enter a city name. |
| Unknown city | 404 | `city_not_found` | City not found. Please check the spelling and try again. |
| Network failure (browser) | — | `network` | Unable to connect. Please check your internet connection. |
| Invalid API key / config | 503 | `auth_error` / `server_config` | Weather service is temporarily unavailable. |
| Quota / rate limit | 429 | `quota_exceeded` | Weather service is temporarily busy. Please try again later. |
| Upstream timeout (8s) | 504 | `timeout` | Weather data is taking longer than expected. Please retry. |
| Other upstream failure | 502 | `upstream_error` | Unable to retrieve weather data at the moment. |

Credentials are never logged or returned.

## Smart Weather Status rules

Source of truth: [`src/lib/weatherStatus.js`](src/lib/weatherStatus.js).

| Priority | Status | Trigger | Recommendation |
|---:|---|---|---|
| 1 | ⛈️ Storm Alert | Thunderstorm condition code/text | Seek appropriate shelter and avoid unnecessary outdoor activities. |
| 2 | 🔥 Heat Alert | Feels-like > 35°C | Limit strenuous outdoor activities. |
| 2 | 💨 Wind Warning | Wind ≥ 40 km/h | Be cautious during outdoor activities. |
| 3 | 🌧️ Rain Check | Rain / drizzle / shower / sleet reported | Carry an umbrella or raincoat. |
| 4 | 🧴 UV Alert | UV index ≥ 6 | Use sun protection before heading outdoors. |
| 5 | 🥶 Freeze Frame | Feels-like ≤ 5°C | Bone-chilling cold — bundle up tight. |
| 5 | 🧥 Sweater Weather | 5°C < feels-like ≤ 15°C | Carry an extra layer before stepping out. |
| 5 | 🌤️ Sky Approved | 15°C < feels-like ≤ 28°C, no adverse conditions | Comfortable weather to head outside. |
| 5 | ☀️ Heat Mode | 28°C < feels-like ≤ 35°C | Stay hydrated and avoid prolonged sun exposure. |

- The highest-priority triggered status is the primary status; other active hazards are shown as additional advisories.
- Temperature comfort labels appear only when no adverse condition applies.
- If essential data is missing, **Sky Status Unavailable** is shown instead of a positive recommendation.
- Recommendations are informational and are not official weather alerts.

> The Sky Credit Score (0–100) is a planned P1 feature and is intentionally out of scope for the MVP.

## Analytics events

`track(event, props)` in `src/lib/analytics.js` sends events to GA4 when `VITE_GA_MEASUREMENT_ID` is set (and always pushes to `window.dataLayer`). Events: `app_opened`, `default_weather_requested`, `city_search_submitted`, `popular_city_clicked`, `weather_api_requested`, `weather_data_loaded`, `weather_data_failed`, `weather_loading_completed`, `recommendation_displayed`. Properties may include selected city, search method (`default` / `manual` / `popular`), request duration, success/failure status, error category, weather status category, device category and timestamp. No API credentials or personal data are included.

## Deploying to Vercel

1. Import the GitHub repository `jhashreya25/credsky` into Vercel (production branch: `main`).
2. In **Project Settings → Environment Variables**, add `WEATHER_API_KEY` (Production, Preview, Development).
3. Optionally add `VITE_GA_MEASUREMENT_ID`.
4. Deploy. Vercel auto-detects Vite, builds `dist/`, and deploys `api/weather.js` as a serverless function.
5. Once the GitHub integration is connected, pushes to `main` automatically trigger production deployments (see the workflow alternative above).

**Automatic deployment:** choose one of these two options:
- **Recommended:** connect the repository in the Vercel dashboard (**Project → Settings → Git → Connect Git Repository**, GitHub). Every push to `main` then triggers a production deployment automatically, including schema validation in the Vercel build.
- Or add a workflow file using a token that has `workflow` permission plus a `VERCEL_TOKEN` repository secret. Every push to `main` then runs tests, builds and deploys with the Vercel CLI.

Or from the CLI:

```bash
npm i -g vercel
vercel link
vercel env add WEATHER_API_KEY production
vercel --prod
```

## Security notes

- `.env*` files, `.vercel/`, `node_modules/` and build output are git-ignored; only `.env.example` with placeholders is committed.
- The browser calls only `/api/weather`; the WeatherAPI key is never present in the bundle, network responses, analytics or logs.
- Responses are sent with `Cache-Control: no-store`; API responses include security headers via `vercel.json`.
- If a key is ever exposed, rotate it in WeatherAPI.com and update the Vercel environment variable.
