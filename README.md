# Battery Dashboard

![Lint](https://github.com/amir-mnassri/battery-monitoring-dashboard/actions/workflows/lint.yml/badge.svg)

Web dashboard for a predictive-maintenance platform for lithium-ion batteries (NASA Battery Dataset).
It consumes the [Battery Monitoring API](https://github.com/amir-mnassri/battery-monitoring-api) and shows the health of each battery and of the whole fleet.

## Features

| Area | What it does |
|---|---|
| Authentication | Login form, JWT stored in the browser, protected routes, automatic redirect to the login page when the token expires (HTTP 401) |
| Fleet overview | Battery cards with latest State of Health (SOH), search, status filter (good, warning, critical), summary indicators |
| Comparison | Chart comparing SOH across the fleet |
| Alerts | Automatic alerts when SOH falls below 70 % (critical) or when the peak temperature exceeds 40 °C (warning) |
| Battery detail | Per-cycle charts (SOH and other measurements), average and maximum temperature, average voltage |

## Stack

| Layer | Technology |
|---|---|
| UI | React 19, React Router, Tailwind CSS 4 |
| Charts and animation | Recharts, Framer Motion, Lucide icons |
| HTTP | Axios (interceptors for the token and 401 handling) |
| Build and tooling | Vite, oxlint |
| Packaging | Docker multi-stage build (Node, then Nginx) |
| CI | GitHub Actions: install and lint on every push and pull request |

## Run locally

1. Start the API (see its repository) and copy `.env.example` to `.env` to set `VITE_API_URL`.
2. Install and start:

```bash
npm install
npm run dev
```

3. Lint and production build:

```bash
npm run lint
npm run build
```

4. Or with Docker (static files served by Nginx on port 80):

```bash
docker build -t battery-dashboard .
docker run -p 8080:80 battery-dashboard
```

`VITE_API_URL` is read at build time. To target another API, set it before `npm run build`.
