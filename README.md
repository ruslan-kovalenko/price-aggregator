# Price Aggregator

A web app for finding discounted products in Ukrainian online stores. Enter a product name or category and compare promotional prices across several retailers (MAUDAU, Silpo, Varus, ATB).

The app is deployed at https://price-aggregator-253434363659.us-central1.run.app/

![Search results for “pesto” across Varus, Maudau, and Silpo](docs/screenshot.jpg)

**Stack:** Vue 3 + Vite (frontend), NestJS (API), Puppeteer and cheerio (scrapers).

## Requirements

- Node.js 20+
- Google Chrome (for Puppeteer; on macOS the system Chrome install is used by default)

## Setup

From the repository root:

```bash
npm install
```

Copy or verify environment files:

- `backend/.env` — store base URLs (`MAUDAU_URL`, `SILPO_URL`, `VARUS_URL`, `ATB_URL`), and optionally `PUPPETEER_EXECUTABLE_PATH`
- `frontend/.env` — `VITE_API_URL=http://localhost:3000`

## Development

From the project root (frontend and backend together):

```bash
npm run dev
```

- **API:** http://localhost:3000 (`GET /products?input=…`)
- **UI:** http://localhost:5173 (Vite default port)
