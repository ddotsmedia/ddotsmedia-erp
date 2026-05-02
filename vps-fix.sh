#!/bin/bash
# DdotsMedia ERP — VPS Fix & Verify Script
# Run on VPS: bash vps-fix.sh

APP="/opt/ddotsmedia-erp"
cd "$APP"

echo ""
echo "============================================"
echo "  DdotsMedia ERP — VPS Fix Script"
echo "============================================"
echo ""

# 1. Fix .env — ensure NODE_ENV=production so server binds to 0.0.0.0
echo ">> Fixing .env..."
if [ -f "$APP/.env" ]; then
  # Update existing .env
  sed -i 's/NODE_ENV=.*/NODE_ENV=production/' "$APP/.env"
  grep -q "NODE_ENV" "$APP/.env" || echo "NODE_ENV=production" >> "$APP/.env"
  grep -q "PORT=5050" "$APP/.env" || echo "PORT=5050" >> "$APP/.env"
  grep -q "ADMIN_PORT=5051" "$APP/.env" || echo "ADMIN_PORT=5051" >> "$APP/.env"
  grep -q "DB_DIR" "$APP/.env" || echo "DB_DIR=$APP/databases" >> "$APP/.env"
  grep -q "JWT_SECRET" "$APP/.env" || echo "JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")" >> "$APP/.env"
else
  JWT=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
  cat > "$APP/.env" << ENVEOF
NODE_ENV=production
PORT=5050
ADMIN_PORT=5051
DB_DIR=$APP/databases
JWT_SECRET=$JWT
ENVEOF
fi
chmod 600 "$APP/.env"
echo "   .env contents:"
cat "$APP/.env"
echo ""

# 2. Ensure database exists
echo ">> Checking database..."
mkdir -p "$APP/databases"
if [ ! -f "$APP/databases/master.db" ]; then
  echo "   Seeding database..."
  node scripts/seed.js
  echo "   Database created"
else
  echo "   Database exists"
fi

# 3. Open ports in firewall
echo ">> Opening firewall ports 5050 and 5051..."
ufw allow 5050/tcp >/dev/null 2>&1 && echo "   Port 5050 open"
ufw allow 5051/tcp >/dev/null 2>&1 && echo "   Port 5051 open"
ufw --force enable >/dev/null 2>&1
ufw allow ssh >/dev/null 2>&1

# 4. Restart PM2 with correct env
echo ">> Restarting PM2 apps..."
pm2 delete all 2>/dev/null || true
sleep 1

# Start ERP
pm2 start "$APP/src/index.js" \
  --name ddots-erp \
  --cwd "$APP" \
  --env production

# Start Admin Portal  
pm2 start "$APP/admin-portal/server.js" \
  --name ddots-admin \
  --cwd "$APP" \
  --env production

pm2 save
sleep 3

# 5. Verify
echo ""
echo ">> Verifying services..."
if curl -s http://localhost:5050/api/health | grep -q "ok"; then
  echo "   ✅ Company ERP running on port 5050"
else
  echo "   ❌ Company ERP not responding — checking logs..."
  pm2 logs ddots-erp --lines 10 --nostream
fi

if curl -s http://localhost:5051/api/health | grep -q "ok"; then
  echo "   ✅ Admin Portal running on port 5051"
else
  echo "   ❌ Admin Portal not responding — checking logs..."
  pm2 logs ddots-admin --lines 10 --nostream
fi

# 6. Get IP
SERVER_IP=$(hostname -I | awk '{print $1}')
echo ""
echo "============================================"
echo "  Access URLs:"
echo ""
echo "  Company ERP:   http://$SERVER_IP:5050"
echo "  Admin Portal:  http://$SERVER_IP:5051"
echo ""
echo "  Super Admin:   superadmin@ddotsmedia.com"
echo "  Password:      SuperAdmin@123"
echo ""
echo "  Demo Company:  admin@democompany.ae"
echo "  Password:      Admin@123"
echo "  Company ID:    demo-company"
echo "============================================"
echo ""

# 7. Create future update script
cat > "$APP/deploy.sh" << 'DEPLOY'
#!/bin/bash
set -e
APP="/opt/ddotsmedia-erp"
cd "$APP"
echo ">> Pulling latest code..."
git pull origin main
echo ">> Installing packages..."
npm install --omit=dev
echo ">> Migrating database..."
node scripts/migrate.js 2>/dev/null || true
echo ">> Building Company ERP..."
cd client && npm install --silent && node node_modules/.bin/react-scripts build && cd ..
echo ">> Building Admin Portal..."
cd admin-portal && npm install --silent && node node_modules/.bin/react-scripts build && cd ..
echo ">> Restarting..."
pm2 reload all
pm2 status
echo "✅ Deploy complete!"
DEPLOY
chmod +x "$APP/deploy.sh"
echo "   Future updates: bash $APP/deploy.sh"
echo ""

pm2 status
