#!/bin/bash
# ══════════════════════════════════════════════════════════════════════════════
# DdotsMedia ERP — Fully Automated VPS Deployment
# Run on VPS: bash auto-deploy.sh
# Fixes all known issues + builds everything fresh
# ══════════════════════════════════════════════════════════════════════════════

set -e
APP="/opt/ddotsmedia-erp"
GREEN='\033[0;32m'; RED='\033[0;31m'; CYAN='\033[0;36m'; YELLOW='\033[1;33m'; NC='\033[0m'
ok() { echo -e "${GREEN}✅ $1${NC}"; }
info() { echo -e "${CYAN}>> $1${NC}"; }
warn() { echo -e "${YELLOW}⚠ $1${NC}"; }

echo ""
echo -e "${CYAN}=========================================${NC}"
echo -e "${CYAN}  DdotsMedia ERP — Auto Deploy${NC}"
echo -e "${CYAN}=========================================${NC}"

cd "$APP"

# ── Fix 1: Server bindings ────────────────────────────────────────────────────
info "[1/8] Fixing server host bindings to 0.0.0.0..."
python3 -c "
import os
for f in ['$APP/src/index.js', '$APP/admin-portal/server.js']:
    if os.path.exists(f):
        c = open(f).read()
        c = c.replace(\"const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';\", \"const HOST = '0.0.0.0';\")
        c = c.replace(\"app.listen(PORT, '127.0.0.1'\", \"app.listen(PORT, '0.0.0.0'\")
        open(f,'w').write(c)
print('Bindings fixed')
"
ok "Bindings fixed (0.0.0.0)"

# ── Fix 2: Clean Prisma traces ────────────────────────────────────────────────
info "[2/8] Removing Prisma traces..."
# Fix any lingering Prisma imports
for f in $(grep -rl "PrismaClient\|@prisma" $APP/src/ 2>/dev/null); do
  echo "  Cleaning: $f"
  python3 -c "
import re
c = open('$f').read()
c = re.sub(r\"const \{ PrismaClient \} = require\('@prisma/client'\);.*?\n\", '', c)
c = re.sub(r\"const prisma = new PrismaClient.*?\);.*?\n\", '', c)
c = c.replace('prisma.', 'req.db.')
open('$f','w').write(c)
"
done
ok "Prisma cleaned"

# ── Fix 3: Install/update packages ────────────────────────────────────────────
info "[3/8] Installing backend packages..."
npm install --omit=dev 2>&1 | tail -3
ok "Backend packages installed"

# ── Fix 4: Fix permissions ────────────────────────────────────────────────────
info "[4/8] Fixing executable permissions..."
chmod -R +x $APP/client/node_modules/.bin/ 2>/dev/null || true
chmod -R +x $APP/admin-portal/node_modules/.bin/ 2>/dev/null || true
ok "Permissions fixed"

# ── Build admin portal ────────────────────────────────────────────────────────
info "[5/8] Building Admin Portal..."
cd $APP/admin-portal
rm -rf build
[ ! -d node_modules ] && npm install --silent 2>&1 | tail -2
chmod +x node_modules/.bin/react-scripts 2>/dev/null || true
npm run build 2>&1 | tail -3
[ -f build/index.html ] && ok "Admin Portal built" || { echo -e "${RED}Admin build failed${NC}"; exit 1; }

# ── Build company ERP ────────────────────────────────────────────────────────
info "[6/8] Building Company ERP (this takes 2-3 min)..."
cd $APP/client
rm -rf build
[ ! -d node_modules ] && npm install --silent 2>&1 | tail -2
chmod +x node_modules/.bin/react-scripts 2>/dev/null || true
npm run build 2>&1 | tail -5
[ -f build/index.html ] && ok "Company ERP built" || { echo -e "${RED}ERP build failed${NC}"; exit 1; }
cd $APP

# ── Restart PM2 ───────────────────────────────────────────────────────────────
info "[7/8] Restarting PM2..."
pm2 delete all 2>/dev/null || true
pm2 start $APP/src/index.js --name ddots-erp --cwd $APP
pm2 start $APP/admin-portal/server.js --name ddots-admin --cwd $APP
pm2 save
sleep 3

# ── Verify ────────────────────────────────────────────────────────────────────
info "[8/8] Verifying..."
if curl -s http://localhost:5050/api/health | grep -q "ok"; then
  ok "ERP responding on port 5050"
else
  warn "ERP not responding yet"
fi
if curl -s http://localhost:5051/api/health | grep -q "ok"; then
  ok "Admin Portal responding on port 5051"
else
  warn "Admin Portal not responding yet"
fi

# Open firewall
ufw allow 5050/tcp >/dev/null 2>&1 || true
ufw allow 5051/tcp >/dev/null 2>&1 || true

IP=$(hostname -I | awk '{print $1}')
echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}  ✅ Deployment Complete!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo -e "  Company ERP:   ${CYAN}http://$IP:5050${NC}"
echo -e "  Admin Portal:  ${CYAN}http://$IP:5051${NC}"
echo ""
echo -e "  Super Admin:   superadmin@ddotsmedia.com / SuperAdmin@123"
echo -e "  Demo Company:  admin@democompany.ae / Admin@123"
echo ""
pm2 status
