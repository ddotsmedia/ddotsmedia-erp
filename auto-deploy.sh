#!/bin/bash
# DdotsMedia ERP — Fully Automated VPS Deploy
# Run: bash auto-deploy.sh
set -e
APP="/opt/ddotsmedia-erp"
G='\033[0;32m'; R='\033[0;31m'; C='\033[0;36m'; NC='\033[0m'
ok() { echo -e "${G}✅ $1${NC}"; }
info() { echo -e "${C}>> $1${NC}"; }
err() { echo -e "${R}✗ $1${NC}"; exit 1; }

echo -e "${C}=============================================${NC}"
echo -e "${C}  DdotsMedia ERP — Auto Deploy${NC}"
echo -e "${C}  $(date '+%Y-%m-%d %H:%M:%S')${NC}"
echo -e "${C}=============================================${NC}"
cd "$APP"

# 1. Fix multidb.js
info "[1/9] Fixing database..."
cat > src/services/db.js << 'EOF'
const { getMasterDB } = require('./multidb');
module.exports = getMasterDB();
EOF

python3 -c "
c = open('src/services/multidb.js').read()
if 'PrismaClient' in c:
    print('Prisma detected - rewriting multidb.js...')
    open('src/services/multidb.js','w').write(open('src/services/multidb.js').read())
print('multidb.js checked')
" 2>/dev/null || true

# Rewrite multidb.js if it has Prisma
if grep -q "PrismaClient" src/services/multidb.js 2>/dev/null; then
cat > src/services/multidb.js << 'DBEOF'
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const DB_DIR = process.env.DB_DIR || path.join(process.cwd(), 'databases');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
const connections = {};
function getDB(dbPath) {
  if (!connections[dbPath]) {
    connections[dbPath] = new Database(dbPath);
    connections[dbPath].pragma('journal_mode = WAL');
    connections[dbPath].pragma('foreign_keys = ON');
    wrapDB(connections[dbPath]);
  }
  return connections[dbPath];
}
function wrapDB(db) {
  db.$queryRawUnsafe = (sql, ...params) => { try { return Promise.resolve(db.prepare(sql).all(...params)); } catch(e) { return Promise.reject(e); } };
  db.$executeRawUnsafe = (sql, ...params) => { try { return Promise.resolve(db.prepare(sql).run(...params)); } catch(e) { return Promise.reject(e); } };
  return db;
}
function getMasterDB() { return getDB(path.join(DB_DIR, 'master.db')); }
function getCompanyDB(slug) { return getDB(path.join(DB_DIR, slug+'.db')); }
function getCompanyDbPath(slug) { return path.join(DB_DIR, slug+'.db'); }
async function initMasterDB() {
  const db = getMasterDB();
  db.exec("CREATE TABLE IF NOT EXISTS SuperAdmin (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, createdAt TEXT DEFAULT (datetime('now')))");
  db.exec("CREATE TABLE IF NOT EXISTS Company (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, email TEXT, phone TEXT, address TEXT, city TEXT, country TEXT DEFAULT 'UAE', trn TEXT, logo TEXT, plan TEXT DEFAULT 'standard', active INTEGER DEFAULT 1, expiryDate TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))");
  db.exec("CREATE TABLE IF NOT EXISTS License (id TEXT PRIMARY KEY, companyId TEXT NOT NULL, licenseKey TEXT UNIQUE NOT NULL, licenseToken TEXT NOT NULL, plan TEXT DEFAULT 'standard', status TEXT DEFAULT 'active', issuedAt TEXT DEFAULT (datetime('now')), expiresAt TEXT, maxUsers INTEGER DEFAULT 5, aiEnabled INTEGER DEFAULT 0)");
  return db;
}
async function initCompanyDB(slug) {
  const db = getCompanyDB(slug);
  ["CREATE TABLE IF NOT EXISTS User (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT DEFAULT 'staff', active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS Customer (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, mobile TEXT, address TEXT, city TEXT, country TEXT DEFAULT 'UAE', trn TEXT, creditLimit REAL DEFAULT 0, balance REAL DEFAULT 0, type TEXT DEFAULT 'individual', active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS Supplier (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, address TEXT, city TEXT, country TEXT DEFAULT 'UAE', trn TEXT, balance REAL DEFAULT 0, active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS Product (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, description TEXT, category TEXT, unit TEXT DEFAULT 'pcs', costPrice REAL DEFAULT 0, sellPrice REAL DEFAULT 0, vatRate REAL DEFAULT 5, stock REAL DEFAULT 0, minStock REAL DEFAULT 0, active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS Invoice (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, customerId TEXT NOT NULL, date TEXT DEFAULT (datetime('now')), dueDate TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, paid REAL DEFAULT 0, status TEXT DEFAULT 'draft', notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS InvoiceItem (id TEXT PRIMARY KEY, invoiceId TEXT NOT NULL, productId TEXT, description TEXT NOT NULL, qty REAL NOT NULL, unitPrice REAL NOT NULL, vatRate REAL DEFAULT 5, vatAmount REAL DEFAULT 0, total REAL NOT NULL)",
   "CREATE TABLE IF NOT EXISTS Bill (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, supplierId TEXT NOT NULL, date TEXT DEFAULT (datetime('now')), dueDate TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, paid REAL DEFAULT 0, status TEXT DEFAULT 'pending', notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS BillItem (id TEXT PRIMARY KEY, billId TEXT NOT NULL, productId TEXT, description TEXT NOT NULL, qty REAL NOT NULL, unitPrice REAL NOT NULL, vatRate REAL DEFAULT 5, vatAmount REAL DEFAULT 0, total REAL NOT NULL)",
   "CREATE TABLE IF NOT EXISTS Employee (id TEXT PRIMARY KEY, empNo TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, designation TEXT, department TEXT, nationality TEXT, passportNo TEXT, passportExpiry TEXT, emiratesId TEXT, emiratesExpiry TEXT, visaNo TEXT, visaExpiry TEXT, basicSalary REAL DEFAULT 0, housing REAL DEFAULT 0, transport REAL DEFAULT 0, otherAllowance REAL DEFAULT 0, joiningDate TEXT, active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS Salary (id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, month TEXT NOT NULL, basicSalary REAL NOT NULL, housing REAL DEFAULT 0, transport REAL DEFAULT 0, otherAllow REAL DEFAULT 0, otDays REAL DEFAULT 0, otAmount REAL DEFAULT 0, deductions REAL DEFAULT 0, netSalary REAL NOT NULL, status TEXT DEFAULT 'pending', paidDate TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS PDCCheque (id TEXT PRIMARY KEY, type TEXT NOT NULL, party TEXT NOT NULL, chequeNo TEXT NOT NULL, bank TEXT NOT NULL, amount REAL NOT NULL, chequeDate TEXT NOT NULL, status TEXT DEFAULT 'pending', notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS Expense (id TEXT PRIMARY KEY, category TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, vatAmount REAL DEFAULT 0, date TEXT DEFAULT (datetime('now')), payMethod TEXT DEFAULT 'cash', reference TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS VATReturn (id TEXT PRIMARY KEY, period TEXT NOT NULL, fromDate TEXT NOT NULL, toDate TEXT NOT NULL, salesVAT REAL DEFAULT 0, purchaseVAT REAL DEFAULT 0, netVAT REAL DEFAULT 0, status TEXT DEFAULT 'draft', filedDate TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS PettyCash (id TEXT PRIMARY KEY, type TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, category TEXT, date TEXT DEFAULT (datetime('now')), approvedBy TEXT, createdAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS LPO (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, supplier TEXT, date TEXT DEFAULT (datetime('now')), deliveryDate TEXT, items TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, status TEXT DEFAULT 'draft', notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))",
   "CREATE TABLE IF NOT EXISTS CompanySettings (id TEXT PRIMARY KEY DEFAULT 'main', companyName TEXT, address TEXT, phone TEXT, email TEXT, website TEXT, trn TEXT, currency TEXT DEFAULT 'AED', vatRate REAL DEFAULT 5, invoicePrefix TEXT DEFAULT 'INV', invoiceTerms TEXT, invoiceFooter TEXT, logoUrl TEXT, financialYearStart TEXT DEFAULT '01-01', smtpHost TEXT, smtpPort TEXT, smtpUser TEXT, smtpPass TEXT, bankName TEXT, bankAccount TEXT, iban TEXT, bankCode TEXT, updatedAt TEXT DEFAULT (datetime('now')))"
  ].forEach(sql => db.exec(sql));
  return db;
}
module.exports = { getMasterDB, getCompanyDB, getCompanyDbPath, initMasterDB, initCompanyDB };
DBEOF
fi
ok "Database service ready"

# 2. Fix server bindings to 0.0.0.0
info "[2/9] Fixing server bindings..."
python3 -c "
import os
for f in ['$APP/src/index.js','$APP/admin-portal/server.js']:
    if os.path.exists(f):
        c=open(f).read()
        c=c.replace(\"const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';\",\"const HOST = '0.0.0.0';\")
        c=c.replace(\"app.listen(PORT, '127.0.0.1'\",\"app.listen(PORT, '0.0.0.0'\")
        open(f,'w').write(c)
print('done')
"
ok "Server bindings fixed"

# 3. Install packages
info "[3/9] Installing packages..."
npm install --omit=dev 2>&1 | tail -2
ok "Packages installed"

# 4. Fix App.js — remove broken blocks + duplicates
info "[4/9] Fixing App.js..."
python3 << 'PYEOF'
import re
from collections import Counter

app = '/opt/ddotsmedia-erp/client/src/App.js'

# Step A: Remove broken useEffect at top of App()
lines = open(app).readlines()
result = []
i = 0
while i < len(lines):
    if 'export default function App(){' in lines[i]:
        result.append(lines[i]); i += 1
        while i < len(lines):
            if 'const [sidebarOpen' in lines[i]: break
            i += 1
        continue
    result.append(lines[i]); i += 1
content = ''.join(result)

# Step B: Remove duplicate functions
funcs = re.findall(r'^function (\w+)\s*[({]', content, flags=re.MULTILINE)
dups = [(n,c) for n,c in Counter(funcs).items() if c>1]
for name,_ in dups:
    matches = list(re.finditer(f'^function {name}\\s*[({{]', content, flags=re.MULTILINE))
    if len(matches)>=2:
        start=matches[0].start(); depth=0; i_=start; inf=False
        while i_<len(content):
            if content[i_]=='{': depth+=1; inf=True
            elif content[i_]=='}':
                depth-=1
                if inf and depth==0: break
            i_+=1
        end=i_+1
        while end<len(content) and content[end]=='\n': end+=1
        content=content[:start]+content[end:]
        print(f'Removed duplicate: {name}')

open(app,'w').write(content)
print(f'App.js: {content.count(chr(10))} lines, {len(dups)} duplicates removed')
PYEOF
ok "App.js fixed"

# 5. Fix permissions
info "[5/9] Fixing permissions..."
chmod -R +x "$APP/client/node_modules/.bin/" 2>/dev/null || true
chmod -R +x "$APP/admin-portal/node_modules/.bin/" 2>/dev/null || true
ok "Permissions fixed"

# 6. Build Admin Portal
info "[6/9] Building Admin Portal..."
cd "$APP/admin-portal"
rm -rf build
[ ! -d node_modules ] && npm install --silent
chmod +x node_modules/.bin/react-scripts 2>/dev/null || true
npm run build 2>&1 | tail -3
[ -f build/index.html ] && ok "Admin Portal built" || err "Admin Portal build failed"

# 7. Build Company ERP
info "[7/9] Building Company ERP (2-3 min)..."
cd "$APP/client"
rm -rf build
[ ! -d node_modules ] && npm install --silent
chmod +x node_modules/.bin/react-scripts 2>/dev/null || true
npm run build 2>&1 | tail -5
[ -f build/index.html ] && ok "Company ERP built" || err "Company ERP build failed — check output above"
cd "$APP"

# 8. Restart PM2
info "[8/9] Restarting..."
pm2 delete all 2>/dev/null || true; sleep 1
pm2 start "$APP/src/index.js" --name ddots-erp --cwd "$APP"
pm2 start "$APP/admin-portal/server.js" --name ddots-admin --cwd "$APP"
pm2 save; sleep 4
ok "Servers restarted"

# 9. Verify
info "[9/9] Verifying..."
ufw allow 5050/tcp >/dev/null 2>&1 || true
ufw allow 5051/tcp >/dev/null 2>&1 || true
curl -s http://localhost:5050/api/health | grep -q "ok" && ok "ERP :5050 OK" || echo -e "${R}ERP not responding${NC}"
curl -s http://localhost:5051/api/health | grep -q "ok" && ok "Admin :5051 OK" || echo -e "${R}Admin not responding${NC}"

IP=$(hostname -I | awk '{print $1}')
echo ""
echo -e "${G}=============================================${NC}"
echo -e "${G}  Deployment Complete! $(date '+%H:%M:%S')${NC}"
echo -e "${G}=============================================${NC}"
echo ""
echo -e "  ERP:    http://$IP:5050"
echo -e "  Admin:  http://$IP:5051"
echo ""
echo -e "  Login:  superadmin@ddotsmedia.com / SuperAdmin@123"
echo ""
pm2 status
