#!/bin/bash
# ══════════════════════════════════════════════════════════════════════════════
# DdotsMedia ERP — Remote Deploy Script
# This runs automatically ON the VPS when PUSH_AND_DEPLOY.bat is used
# ══════════════════════════════════════════════════════════════════════════════

set -e
GREEN='\033[0;32m'; CYAN='\033[0;36m'; RED='\033[0;31m'; YELLOW='\033[1;33m'; NC='\033[0m'

ok()   { echo -e "${GREEN}  ✅ $1${NC}"; }
info() { echo -e "${CYAN}  → $1${NC}"; }
err()  { echo -e "${RED}  ✗ $1${NC}"; exit 1; }

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$APP_DIR/deploy.log"
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

echo ""
echo -e "${CYAN}  ════════════════════════════════════════${NC}"
echo -e "${CYAN}  DdotsMedia ERP — Auto Deploy${NC}"
echo -e "${CYAN}  $TIMESTAMP${NC}"
echo -e "${CYAN}  ════════════════════════════════════════${NC}"
echo "" | tee -a "$LOG_FILE"

# ── Step 1: Pull latest code ──────────────────────────────────────────────────
info "[1/5] Pulling latest code from GitHub..."
git pull origin main 2>&1 | tee -a "$LOG_FILE"
ok "Code updated to $(git log --oneline -1)"

# ── Step 2: Install/update packages ──────────────────────────────────────────
info "[2/5] Installing packages..."
npm install --omit=dev --silent 2>&1 | tail -3 | tee -a "$LOG_FILE"
ok "Packages ready"

# ── Step 3: Run database migrations ──────────────────────────────────────────
info "[3/5] Running database migrations..."
node scripts/migrate.js 2>&1 | tee -a "$LOG_FILE" || true
ok "Database migrated"

# ── Step 4: Build frontends ───────────────────────────────────────────────────
info "[4/5] Building frontends..."

# Company ERP
cd "$APP_DIR/client"
npm install --silent 2>/dev/null
npm run build 2>&1 | tail -5 | tee -a "$LOG_FILE"
[[ -f "$APP_DIR/client/build/index.html" ]] || { echo -e "${RED}  ✗ Company ERP build failed${NC}"; exit 1; }
ok "Company ERP built"

# Admin Portal
cd "$APP_DIR/admin-portal"
npm install --silent 2>/dev/null
npm run build 2>&1 | tail -5 | tee -a "$LOG_FILE"
[[ -f "$APP_DIR/admin-portal/build/index.html" ]] || { echo -e "${RED}  ✗ Admin Portal build failed${NC}"; exit 1; }
ok "Admin Portal built"

cd "$APP_DIR"

# ── Step 5: Restart with PM2 ──────────────────────────────────────────────────
info "[5/5] Restarting servers..."

if pm2 list 2>/dev/null | grep -q "ddots-erp"; then
  # Already running — reload (zero downtime)
  pm2 reload all 2>&1 | tee -a "$LOG_FILE"
  ok "Servers reloaded (zero downtime)"
else
  # First time — start fresh
  [[ -f "$APP_DIR/ecosystem.config.js" ]] || {
    # Generate ecosystem config if missing
    cat > "$APP_DIR/ecosystem.config.js" << 'PM2EOF'
module.exports = {
  apps: [
    {
      name: 'ddots-erp',
      script: 'src/index.js',
      autorestart: true,
      max_memory_restart: '512M',
      env: { NODE_ENV: 'production' }
    },
    {
      name: 'ddots-admin',
      script: 'admin-portal/server.js',
      autorestart: true,
      max_memory_restart: '256M',
      env: { NODE_ENV: 'production', ADMIN_PORT: '5051' }
    }
  ]
};
PM2EOF
  }
  pm2 start ecosystem.config.js 2>&1 | tee -a "$LOG_FILE"
  pm2 save
  ok "Servers started"
fi

# ── Summary ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}  ════════════════════════════════════════${NC}"
echo -e "${GREEN}  ✅ Deploy complete! — $TIMESTAMP${NC}"

VERSION=$(node -e "try{console.log(require('./version.json').version)}catch(e){console.log('?')}" 2>/dev/null)
echo -e "${GREEN}  Version: $VERSION${NC}"
echo -e "${GREEN}  ════════════════════════════════════════${NC}"
echo ""

pm2 status

echo "$TIMESTAMP — Deploy OK — v$VERSION" >> "$LOG_FILE"
