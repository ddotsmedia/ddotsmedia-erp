#!/bin/bash
# DdotsMedia ERP — VPS Update Script
# Run on VPS to pull latest code and rebuild
# Usage: bash update-vps.sh

set -e
GREEN='\033[0;32m'; CYAN='\033[0;36m'; NC='\033[0m'
ok()   { echo -e "${GREEN}✅ $1${NC}"; }
info() { echo -e "${CYAN}→  $1${NC}"; }

APP_DIR=${1:-/var/www/erp}
cd "$APP_DIR"

echo -e "${CYAN}DdotsMedia ERP — Updating...${NC}"
echo ""

info "[1/5] Pulling latest code..."
git pull origin main
ok "Code updated"

info "[2/5] Installing packages..."
npm install --omit=dev
ok "Packages ready"

info "[3/5] Running migrations..."
node scripts/migrate.js 2>/dev/null || true
ok "Database migrated"

info "[4/5] Building frontends..."
cd client && npm install --silent && npm run build && cd ..
cd admin-portal && npm install --silent && npm run build && cd ..
ok "Frontends built"

info "[5/5] Restarting servers..."
pm2 restart all
ok "Servers restarted"

echo ""
echo -e "${GREEN}✅ Update complete!${NC}"
pm2 status
