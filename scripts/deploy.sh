#!/usr/bin/env bash
#
# Deploy the game to the production server: builds it, and copies the build
# (dist/) to the server, where nginx serves it as static files. There's no
# app server to restart: the new version is live as soon as the copy ends.
#
# Usage:
#   scripts/deploy.sh           build & upload the current commit
#   scripts/deploy.sh --nginx   also install deploy/nginx/wbwwb.conf and reload nginx
#                               (first time only: certbot edits the installed
#                               copy to add HTTPS, so re-run certbot after this)
#
# Configuration (override via environment variables):
#   SERVER_HOST   SSH target, as user@host (default: root@167.99.234.31)
#   SERVER_PATH   where the game's files go (default: /var/www/wbwwb)
#   SITE_URL      printed at the end (default: https://game.humorforeverybody.com/)

set -euo pipefail

SERVER_HOST="${SERVER_HOST:-root@167.99.234.31}"
SERVER_PATH="${SERVER_PATH:-/var/www/wbwwb}"
SITE_URL="${SITE_URL:-https://game.humorforeverybody.com/}"

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if [ -n "$(git status --porcelain)" ]; then
  echo "You have uncommitted local changes - commit or stash them first." >&2
  exit 1
fi

COMMIT="$(git rev-parse --short HEAD)"
echo "Building $COMMIT..."
npm run build
echo "$COMMIT" > dist/version.txt

if [ "${1:-}" = "--nginx" ]; then
  echo "Installing the nginx site on $SERVER_HOST..."
  scp deploy/nginx/wbwwb.conf "$SERVER_HOST:/etc/nginx/sites-available/wbwwb.conf"
  ssh "$SERVER_HOST" "ln -sf /etc/nginx/sites-available/wbwwb.conf /etc/nginx/sites-enabled/wbwwb.conf && \
    nginx -t && systemctl reload nginx"
fi

echo "Uploading to $SERVER_HOST:$SERVER_PATH..."
ssh "$SERVER_HOST" "mkdir -p '$SERVER_PATH'"
# --delete-after: old files go only once the new ones are all in place
# (macOS's own rsync is too old for --chmod, so permissions are set after)
rsync -az --delete-after dist/ "$SERVER_HOST:$SERVER_PATH/"
ssh "$SERVER_HOST" "chmod -R u=rwX,go=rX '$SERVER_PATH'"

echo "Deployed $COMMIT. $SITE_URL"
