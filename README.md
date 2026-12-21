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

## Other commands

| Command         | Description                                     |
| --------------- | ----------------------------------------------- |
| `npm run build` | Build backend and frontend                      |
| `npm run start` | Run the API in production mode (`backend` only) |
| `npm run lint`  | Run ESLint in both packages                     |

Individual workspaces (optional):

```bash
npm run dev -w frontend
npm run start:dev -w backend
```

## Deploy to Google Cloud Run

### Prerequisites

- [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) (`gcloud`)
- A GCP project with Cloud Run and Cloud Build enabled
- `gcloud auth login` and `gcloud config set project YOUR_PROJECT_ID`

### Build and deploy

From the repository root:

```bash
gcloud run deploy price-aggregator \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 2 \
  --timeout 300 \
  --set-env-vars "MAUDAU_URL=https://maudau.com.ua,SILPO_URL=https://silpo.ua,VARUS_URL=https://varus.ua,ATB_URL=https://atbmarket.com,PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium"
```

Adjust the service name and region if needed. Store URLs can also be set in the Cloud Run console under **Variables & secrets**.

The image installs Chromium for Puppeteer scrapers (Silpo, Varus, ATB). Use at least **2Gi** memory and a longer request **timeout** (scraping can take tens of seconds).

### Troubleshooting deploy

**`PERMISSION_DENIED` for `PROJECT_NUMBER-compute@developer.gserviceaccount.com`** — new GCP projects use the Compute default service account for Cloud Build. Grant it build permissions (replace `PROJECT_ID` and `PROJECT_NUMBER`):

```bash
SA=PROJECT_NUMBER-compute@developer.gserviceaccount.com
gcloud projects add-iam-policy-binding PROJECT_ID \
  --member="serviceAccount:$SA" --role=roles/cloudbuild.builds.builder
gcloud projects add-iam-policy-binding PROJECT_ID \
  --member="serviceAccount:$SA" --role=roles/storage.objectAdmin
gcloud projects add-iam-policy-binding PROJECT_ID \
  --member="serviceAccount:$SA" --role=roles/artifactregistry.writer
```

**`npm 403` from a private registry during `npm ci`** — the repo pins the public registry in `.npmrc`. Run `npm install` from the project root (not behind a corporate npm mirror) before deploying so `package-lock.json` uses `registry.npmjs.org`.

**`Cannot find module @rollup/rollup-linux-x64-gnu`** — the lockfile was created on macOS. The Dockerfile installs the Linux Rollup binary before `vite build`.

### Local Docker smoke test

```bash
docker build -t price-aggregator .
docker run --rm -p 8080:8080 \
  -e MAUDAU_URL=https://maudau.com.ua \
  -e SILPO_URL=https://silpo.ua \
  -e VARUS_URL=https://varus.ua \
  -e ATB_URL=https://atbmarket.com \
  -e PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
  price-aggregator
```

Open http://localhost:8080
