#!/bin/bash
set -e
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
ok()   { echo -e "${GREEN}✅ $1${NC}"; }
info() { echo -e "${CYAN}>> $1${NC}"; }
warn() { echo -e "${YELLOW}⚠  $1${NC}"; }

APP_DIR="/opt/ddotsmedia-erp"
cd "$APP_DIR"

echo ""
echo -e "${CYAN}============================================${NC}"
echo -e "${CYAN}  DdotsMedia ERP - VPS Setup${NC}"
echo -e "${CYAN}============================================${NC}"
echo ""

# 1. Node.js
info "Installing Node.js 20..."
if ! command -v node &>/dev/null || [[ $(node -v | cut -d. -f1 | tr -d 'v') -lt 18 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash - >/dev/null 2>&1
  apt-get install -y -qq nodejs
fi
ok "Node.js $(node -v)"

# 2. Nginx
info "Installing Nginx..."
apt-get install -y -qq nginx
ok "Nginx ready"

# 3. PM2
info "Installing PM2..."
npm install -g pm2 --silent >/dev/null 2>&1
ok "PM2 $(pm2 -v)"

# 4. Backend packages
info "Installing backend packages..."
npm install --omit=dev
ok "Backend packages done"

# 5. Build Company ERP
info "Building Company ERP frontend (2-3 min)..."
cd "$APP_DIR/client"
npm install
npm run build
ok "Company ERP built"

# 6. Build Admin Portal
info "Building Admin Portal..."
cd "$APP_DIR/admin-portal"
npm install
npm run build
ok "Admin Portal built"

cd "$APP_DIR"

# 7. Environment config
info "Creating .env config..."
if [[ ! -f "$APP_DIR/.env" ]]; then
  JWT=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
  LIC=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
  cat > "$APP_DIR/.env" << ENV
NODE_ENV=production
PORT=5050
ADMIN_PORT=5051
DB_DIR=$APP_DIR/databases
JWT_SECRET=$JWT
LICENSE_SECRET=$LIC
ENV
  chmod 600 "$APP_DIR/.env"
fi
ok ".env ready"

# 8. Database
info "Setting up database..."
mkdir -p "$APP_DIR/databases"
node scripts/seed.js
ok "Database ready"

# 9. PM2 config
info "Starting apps with PM2..."
cat > "$APP_DIR/ecosystem.config.js" << PM2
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
      out_file: '/var/log/ddots-erp-out.log'
    },
    {
      name: 'ddots-admin',
      script: 'admin-portal/server.js',
      cwd: '$APP_DIR',
      autorestart: true,
      max_memory_restart: '256M',
      env: { NODE_ENV: 'production', ADMIN_PORT: '5051' },
      error_file: '/var/log/ddots-admin-error.log',
      out_file: '/var/log/ddots-admin-out.log'
    }
  ]
};
PM2

pm2 delete all 2>/dev/null || true
pm2 start "$APP_DIR/ecosystem.config.js"
pm2 save
pm2 startup 2>/dev/null | grep "sudo\|systemctl" | bash 2>/dev/null || true
ok "PM2 running"

# 10. Nginx config
info "Configuring Nginx..."
cat > /etc/nginx/sites-available/ddots-erp << NGINX
server {
    listen 80;
    server_name _;
    client_max_body_size 20M;
    gzip on;
    gzip_types text/plain application/json application/javascript text/css;

    location /api/ {
        proxy_pass http://127.0.0.1:5050;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }
    location / {
        proxy_pass http://127.0.0.1:5050;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
server {
    listen 8080;
    server_name _;
    client_max_body_size 20M;
    location / {
        proxy_pass http://127.0.0.1:5051;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/ddots-erp /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
ok "Nginx configured"

# 11. Firewall
info "Configuring firewall..."
ufw --force enable >/dev/null 2>&1
ufw allow ssh >/dev/null 2>&1
ufw allow 80/tcp >/dev/null 2>&1
ufw allow 8080/tcp >/dev/null 2>&1
ok "Firewall ready"

# 12. Deploy script for future updates
cat > "$APP_DIR/deploy.sh" << 'DEPLOY'
#!/bin/bash
set -e
APP_DIR="/opt/ddotsmedia-erp"
cd "$APP_DIR"
echo ">> Pulling latest code..."
git pull origin main
echo ">> Installing packages..."
npm install --omit=dev
echo ">> Running migrations..."
node scripts/migrate.js 2>/dev/null || true
echo ">> Building Company ERP..."
cd client && npm install --silent && npm run build && cd ..
echo ">> Building Admin Portal..."
cd admin-portal && npm install --silent && npm run build && cd ..
echo ">> Restarting servers..."
pm2 reload all
pm2 status
echo "✅ Deploy complete!"
DEPLOY
chmod +x "$APP_DIR/deploy.sh"
ok "deploy.sh created for future updates"

# Done
IP=$(curl -s ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')
echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}  Setup Complete!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo -e "  Company ERP:   ${GREEN}http://$IP${NC}"
echo -e "  Admin Portal:  ${GREEN}http://$IP:8080${NC}"
echo ""
echo -e "  Super Admin:   superadmin@ddotsmedia.com"
echo -e "  Password:      ${YELLOW}SuperAdmin@123${NC}"
echo ""
echo -e "  Demo login:    admin@democompany.ae"
echo -e "  Password:      ${YELLOW}Admin@123${NC}"
echo -e "  Company:       demo-company"
echo ""
echo -e "  Future updates: ${CYAN}bash /opt/ddotsmedia-erp/deploy.sh${NC}"
echo ""
pm2 status
