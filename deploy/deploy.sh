#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/stillroom}"
PORT="${PORT:-4178}"

echo "[1/4] Preparing directories in ${APP_DIR}..."
mkdir -p "${APP_DIR}/logs"
cd "${APP_DIR}"

echo "[2/4] Installing production dependencies (ws only)..."
npm ci --omit=dev

echo "[3/4] Starting or reloading PM2 process..."
if pm2 describe stillroom >/dev/null 2>&1; then
  pm2 reload deploy/ecosystem.config.cjs --update-env
else
  pm2 start deploy/ecosystem.config.cjs
fi
pm2 save

echo "[4/4] Verifying /healthz on 127.0.0.1:${PORT}..."
for i in $(seq 1 15); do
  if curl -fsS "http://127.0.0.1:${PORT}/healthz"; then
    echo ""
    echo "Still Room is healthy and live on port ${PORT}."
    exit 0
  fi
  sleep 1
done

echo "ERROR: Still Room failed health check on port ${PORT}." >&2
pm2 logs stillroom --lines 30 --nostream || true
exit 1
