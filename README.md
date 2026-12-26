# COVID-19 Data Dashboard

An interactive **Angular 16** analytics dashboard powered by the [**`covid_api`**](https://github.com/thehvshah97/Covid-API) FastAPI backend serving historical US state metrics from [The COVID Tracking Project](https://covidtracking.com/data/api) archive.

![COVID-19 Tracker Dashboard Preview](docs/dashboard-preview.jpg)

*Sample dashboard mockup (illustrative figures shown; the live app pulls real historical data from `covid_api`).*

> **Archive notice:** The COVID Tracking Project stopped collecting new data on **March 7, 2021**. The dashboard defaults to the **latest available reporting window** so every view immediately surfaces meaningful historical data.

## Features

- **State Overview Dashboard (`/dashboard`)**
  - Dynamic state selector populated from `/api/v1/states` (all US states & territories)
  - Preset windows (`7D`, `14D`, `30D`, `90D`, `180D`, `1Y`) plus custom date ranges
  - 6 KPI summary cards including computed **Test Positivity Rate**
  - Interactive **Chart.js** time-series visualization with metric switcher (*Cases*, *Deaths*, *Hospitalized*, *Tests*), Line/Bar toggle, and optional **7-day rolling average** overlay
  - Sortable daily reporting table with data quality grade badges and **CSV export**
  - State context panel with official health links, last update timestamp, and reporting notes
- **Range Explorer & State Comparison (`/explorer`)**
  - Reactive form for exact historical date queries with quick surge presets (*Final 30 Days*, *Winter Surge*, *Summer Wave*, *Early Spring*)
  - Optional side-by-side comparison of two states with overlay trend chart and comparative metrics table
  - CSV export for the queried range
- **States Directory (`/states`)**
  - Debounced live search via `/api/v1/states?q=...`
  - Official links, expandable reporting caveats, and one-click navigation into a state's dashboard
- **Live API Status Indicator**
  - Header badge querying `/api/v1/status` with click-to-refresh and upstream availability tooltip

## Project Structure

```text
src/
├── environments/
│   ├── environment.ts              # API base URL (default: http://127.0.0.1:8000)
│   └── environment.prod.ts
├── styles.css                      # Global design tokens & responsive layout utilities
└── app/
    ├── core/
    │   ├── models/covid.models.ts  # TypeScript interfaces matching covid_api schemas
    │   ├── services/
    │   │   ├── covid-api.service.ts
    │   │   └── dashboard-state.service.ts
    │   └── utils/covid.utils.ts    # Date formatting, moving average, positivity, CSV export
    ├── shared/components/
    │   └── api-status/             # Live backend health pill
    └── features/
        ├── dashboard/              # Overview KPIs, table, context panel
        │   └── components/
        │       └── state-chart/    # Interactive Line/Bar Chart.js component
        ├── range-explorer/         # Custom date-range query & state comparison
        └── states-directory/       # Searchable US states & territories directory
```

## Running Locally

### 1. Start the FastAPI backend (`covid_api`)

Clone and run the backend repository ([`thehvshah97/Covid-API`](https://github.com/thehvshah97/Covid-API)):

```bash
git clone https://github.com/thehvshah97/Covid-API.git
cd Covid-API
python3 -m venv .venv
source .venv/bin/activate
pip install -e .
uvicorn covid_api.main:app --reload
```

The API runs at `http://127.0.0.1:8000` (interactive docs at `/docs`).

### 2. Start the Angular frontend

```bash
npm install
npm start
```

Navigate to `http://localhost:4200/`.

To point the frontend at a different API host, update `apiBaseUrl` in `src/environments/environment.ts` (and `environment.prod.ts`).

## Build & Test

```bash
npm run build
npm test
```

## API Endpoints Used

| Endpoint | Purpose |
| --- | --- |
| `GET /api/v1/status` | Service & upstream availability badge |
| `GET /api/v1/states?q=` | State picker options & searchable directory |
| `GET /api/v1/states/{state}` | State metadata, links, and reporting notes |
| `GET /api/v1/states/{state}/daily` | Historical daily series for charts, table, & CSV export |
| `GET /api/v1/states/{state}/summary` | Aggregated window KPIs and comparisons |
