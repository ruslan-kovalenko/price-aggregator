FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y \
    chromium \
    ca-certificates \
    fonts-liberation \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app
COPY .npmrc package.json package-lock.json ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
RUN npm ci
COPY . .

# Lockfile is generated on macOS; Cloud Build is linux/amd64 and needs native optional deps.
RUN npm install --no-save --workspace=frontend \
    @rollup/rollup-linux-x64-gnu \
    sass-embedded-linux-x64

ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build -w backend && npm run build-only -w frontend

ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

CMD ["npm", "run", "start:prod", "-w", "backend"]