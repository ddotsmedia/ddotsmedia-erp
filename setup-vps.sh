#!/bin/bash
# DdotsMedia ERP — VPS First-Time Setup
# Run once: bash setup-vps.sh
set -e
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
ok()   { echo -e "${GREEN}  ✅ $1${NC}"; }
info() { echo -e "${CYAN}  → $1${NC}"; }
warn() { echo -e "${YELLOW}  ⚠  $1${NC}"; }
err()  { echo -e "${RED}  ✗  $1${NC}"; exit 1; }

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo -e "${CYAN}  ╔══════════════════════════════════════════╗${NC}"
echo -e "${CYAN}  ║   DdotsMedia ERP — VPS Setup Script     ║${NC}"
echo -e "${CYAN}  ║   Dir: $APP_DIR   ║${NC}"
echo -e "${CYAN}  ╚══════════════════════════════════════════╝${NC}"
echo ""
read -p "  Domain (e.g. erp.yourdomain.com) or Enter for IP only: " DOMAIN
echo ""

# ── 1. System packages ────────────────────────────────────────────────────────
info "[1/7] Installing system packages..."
apt-get update -qq
if ! command -v node &>/dev/null || [[ $(node -v | cut -d. -f1 | tr -d 'v') -lt 18 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash - >/dev/null 2>&1
  apt-get install -y -qq nodejs
fi
apt-get install -y -qq nginx git curl
npm install -g pm2 --silent >/dev/null 2>&1
[[ -n "$DOMAIN" ]] && apt-get install -y -qq certbot python3-certbot-nginx
ok "Node $(node -v), Nginx, PM2 $(pm2 -v), Git"

# ── 2. Node packages ──────────────────────────────────────────────────────────
info "[2/7] Installing Node packages..."
cd "$APP_DIR" && npm install --omit=dev
ok "Packages installed"

# ── 3. Build frontends ────────────────────────────────────────────────────────
info "[3/7] Building frontends..."
cd "$APP_DIR/client" && npm install && npm run build
[[ -f "build/index.html" ]] && ok "Company ERP built" || err "ERP build failed"
cd "$APP_DIR/admin-portal" && npm install && npm run build
[[ -f "build/index.html" ]] && ok "Admin Portal built" || err "Admin build failed"
cd "$APP_DIR"

# ── 4. Environment ────────────────────────────────────────────────────────────
info "[4/7] Creating .env config..."
if [[ ! -f "$APP_DIR/.env" ]]; then
  JWT=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
  LIC=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
  cat > "$APP_DIR/.env" << EOF
NODE_ENV=production
PORT=5050
ADMIN_PORT=5051
DB_DIR=$APP_DIR/databases
JWT_SECRET=$JWT
LICENSE_SECRET=$LIC
# ANTHROPIC_API_KEY=sk-ant-...
EOF
  chmod 600 "$APP_DIR/.env"
  ok ".env created with secure random secrets"
else
  ok ".env already exists — keeping current config"
fi

# ── 5. Database ───────────────────────────────────────────────────────────────
info "[5/7] Setting up database..."
mkdir -p "$APP_DIR/databases"
node scripts/seed.js
ok "Database ready"

# ── 6. PM2 ───────────────────────────────────────────────────────────────────
info "[6/7] Starting with PM2..."
cat > "$APP_DIR/ecosystem.config.js" << EOF
module.exports = {
  apps: [
    {
      name: 'ddots-erp',
      script: 'src/index.js',
      cwd: '$APP_DIR',
      autorestart: true,
      max_memory_restart: '512M',
      env: { NODE_ENV: 'production', PORT: '5050' },
      error_file: '/var/log/ddots-erp-error.log',
      out_file:   '/var/log/ddots-erp-out.log',
    },
    {
      name: 'ddots-admin',
      script: 'admin-portal/server.js',
      cwd: '$APP_DIR',
      autorestart: true,
      max_memory_restart: '256M',
      env: { NODE_ENV: 'production', ADMIN_PORT: '5051' },
      error_file: '/var/log/ddots-admin-error.log',
      out_file:   '/var/log/ddots-admin-out.log',
    }
  ]
};
EOF
pm2 delete all 2>/dev/null || true
pm2 start "$APP_DIR/ecosystem.config.js"
pm2 save
env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u root --hp /root 2>/dev/null | grep "sudo\|systemctl" | bash 2>/dev/null || true
ok "PM2 running — auto-starts on reboot"

# ── 7. Nginx ──────────────────────────────────────────────────────────────────
info "[7/7] Configuring Nginx..."
if [[ -n "$DOMAIN" ]]; then
  cat > /etc/nginx/sites-available/ddots-erp << EOF
server {
    listen 80; server_name $DOMAIN;
    client_max_body_size 20M;
    gzip on; gzip_types text/plain application/json application/javascript text/css;
    location /api/ {
        proxy_pass http://127.0.0.1:5050;
        proxy_set_header Host \$host; proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    location / { proxy_pass http://127.0.0.1:5050; proxy_set_header Host \$host; }
}
server {
    listen 80; server_name admin.$DOMAIN;
    client_max_body_size 20M;
    location / { proxy_pass http://127.0.0.1:5051; proxy_set_header Host \$host; }
}
EOF
else
  cat > /etc/nginx/sites-available/ddots-erp << EOF
server {
    listen 80; server_name _;
    client_max_body_size 20M;
    gzip on; gzip_types text/plain application/json application/javascript text/css;
    location /api/ {
        proxy_pass http://127.0.0.1:5050;
        proxy_set_header Host \$host; proxy_set_header X-Real-IP \$remote_addr;
    }
    location / { proxy_pass http://127.0.0.1:5050; proxy_set_header Host \$host; }
}
server {
    listen 8080; server_name _;
    client_max_body_size 20M;
    location / { proxy_pass http://127.0.0.1:5051; proxy_set_header Host \$host; }
}
EOF
fi
ln -sf /etc/nginx/sites-available/ddots-erp /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx && ok "Nginx configured"

# SSL
if [[ -n "$DOMAIN" ]]; then
  certbot --nginx -d "$DOMAIN" -d "admin.$DOMAIN" --non-interactive --agree-tos \
    --email "info@ddotsmedia.com" --redirect 2>/dev/null \
    && ok "SSL enabled" \
    || warn "SSL failed — run manually: certbot --nginx -d $DOMAIN after DNS is set"
fi

# Firewall
ufw --force enable >/dev/null 2>&1
ufw allow ssh >/dev/null 2>&1; ufw allow 80/tcp >/dev/null 2>&1; ufw allow 443/tcp >/dev/null 2>&1
[[ -z "$DOMAIN" ]] && ufw allow 8080/tcp >/dev/null 2>&1

chmod +x "$APP_DIR/deploy-remote.sh" "$APP_DIR/update-vps.sh" 2>/dev/null || true

# ── Done ──────────────────────────────────────────────────────────────────────
IP=$(curl -s ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')
echo ""
echo -e "${GREEN}  ╔══════════════════════════════════════════╗${NC}"
echo -e "${GREEN}  ║         Setup Complete! 🎉               ║${NC}"
echo -e "${GREEN}  ╚══════════════════════════════════════════╝${NC}"
echo ""
if [[ -n "$DOMAIN" ]]; then
  echo -e "  Company ERP:   ${GREEN}https://$DOMAIN${NC}"
  echo -e "  Admin Portal:  ${GREEN}https://admin.$DOMAIN${NC}"
else
  echo -e "  Company ERP:   ${GREEN}http://$IP${NC}"
  echo -e "  Admin Portal:  ${GREEN}http://$IP:8080${NC}"
fi
echo ""
echo -e "  Super Admin:   superadmin@ddotsmedia.com / ${YELLOW}SuperAdmin@123${NC}"
echo -e "  Demo:          admin@democompany.ae / ${YELLOW}Admin@123${NC}"
echo ""
echo -e "  Future updates: ${CYAN}bash deploy-remote.sh${NC}"
echo ""
pm2 status
