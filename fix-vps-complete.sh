#!/bin/bash
# Complete VPS fix - run once to fix all issues
set -e
APP="/opt/ddotsmedia-erp"
cd "$APP"

echo "=== Step 1: Fix multidb.js (remove Prisma) ==="
cat > src/services/multidb.js << 'EOF'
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
function getCompanyDB(slug) { return getDB(path.join(DB_DIR, slug + '.db')); }
function getCompanyDbPath(slug) { return path.join(DB_DIR, slug + '.db'); }
async function initMasterDB() {
  const db = getMasterDB();
  db.exec(`CREATE TABLE IF NOT EXISTS SuperAdmin (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, createdAt TEXT DEFAULT (datetime('now')))`);
  db.exec(`CREATE TABLE IF NOT EXISTS Company (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, email TEXT, phone TEXT, address TEXT, city TEXT, country TEXT DEFAULT 'UAE', trn TEXT, logo TEXT, plan TEXT DEFAULT 'standard', active INTEGER DEFAULT 1, expiryDate TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`);
  db.exec(`CREATE TABLE IF NOT EXISTS License (id TEXT PRIMARY KEY, companyId TEXT NOT NULL, licenseKey TEXT UNIQUE NOT NULL, licenseToken TEXT NOT NULL, plan TEXT DEFAULT 'standard', status TEXT DEFAULT 'active', issuedAt TEXT DEFAULT (datetime('now')), expiresAt TEXT, maxUsers INTEGER DEFAULT 5, aiEnabled INTEGER DEFAULT 0, notes TEXT, createdBy TEXT)`);
  return db;
}
async function initCompanyDB(slug) {
  const db = getCompanyDB(slug);
  ['CREATE TABLE IF NOT EXISTS User (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT DEFAULT \'staff\', active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS Customer (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, mobile TEXT, address TEXT, city TEXT, country TEXT DEFAULT \'UAE\', trn TEXT, creditLimit REAL DEFAULT 0, balance REAL DEFAULT 0, type TEXT DEFAULT \'individual\', active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS Supplier (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, address TEXT, city TEXT, country TEXT DEFAULT \'UAE\', trn TEXT, balance REAL DEFAULT 0, active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS Product (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, description TEXT, category TEXT, unit TEXT DEFAULT \'pcs\', costPrice REAL DEFAULT 0, sellPrice REAL DEFAULT 0, vatRate REAL DEFAULT 5, stock REAL DEFAULT 0, minStock REAL DEFAULT 0, active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS Invoice (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, customerId TEXT NOT NULL, date TEXT DEFAULT (datetime(\'now\')), dueDate TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, paid REAL DEFAULT 0, status TEXT DEFAULT \'draft\', notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS InvoiceItem (id TEXT PRIMARY KEY, invoiceId TEXT NOT NULL, productId TEXT, description TEXT NOT NULL, qty REAL NOT NULL, unitPrice REAL NOT NULL, vatRate REAL DEFAULT 5, vatAmount REAL DEFAULT 0, total REAL NOT NULL)',
   'CREATE TABLE IF NOT EXISTS Bill (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, supplierId TEXT NOT NULL, date TEXT DEFAULT (datetime(\'now\')), dueDate TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, paid REAL DEFAULT 0, status TEXT DEFAULT \'pending\', notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS BillItem (id TEXT PRIMARY KEY, billId TEXT NOT NULL, productId TEXT, description TEXT NOT NULL, qty REAL NOT NULL, unitPrice REAL NOT NULL, vatRate REAL DEFAULT 5, vatAmount REAL DEFAULT 0, total REAL NOT NULL)',
   'CREATE TABLE IF NOT EXISTS Employee (id TEXT PRIMARY KEY, empNo TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, designation TEXT, department TEXT, nationality TEXT, passportNo TEXT, passportExpiry TEXT, emiratesId TEXT, emiratesExpiry TEXT, visaNo TEXT, visaExpiry TEXT, basicSalary REAL DEFAULT 0, housing REAL DEFAULT 0, transport REAL DEFAULT 0, otherAllowance REAL DEFAULT 0, joiningDate TEXT, active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS Salary (id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, month TEXT NOT NULL, basicSalary REAL NOT NULL, housing REAL DEFAULT 0, transport REAL DEFAULT 0, otherAllow REAL DEFAULT 0, otDays REAL DEFAULT 0, otAmount REAL DEFAULT 0, deductions REAL DEFAULT 0, netSalary REAL NOT NULL, status TEXT DEFAULT \'pending\', paidDate TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS PDCCheque (id TEXT PRIMARY KEY, type TEXT NOT NULL, party TEXT NOT NULL, chequeNo TEXT NOT NULL, bank TEXT NOT NULL, amount REAL NOT NULL, chequeDate TEXT NOT NULL, status TEXT DEFAULT \'pending\', notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS Expense (id TEXT PRIMARY KEY, category TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, vatAmount REAL DEFAULT 0, date TEXT DEFAULT (datetime(\'now\')), payMethod TEXT DEFAULT \'cash\', reference TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS VATReturn (id TEXT PRIMARY KEY, period TEXT NOT NULL, fromDate TEXT NOT NULL, toDate TEXT NOT NULL, salesVAT REAL DEFAULT 0, purchaseVAT REAL DEFAULT 0, netVAT REAL DEFAULT 0, status TEXT DEFAULT \'draft\', filedDate TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS PettyCash (id TEXT PRIMARY KEY, type TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, category TEXT, date TEXT DEFAULT (datetime(\'now\')), approvedBy TEXT, createdAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS LPO (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, supplier TEXT, date TEXT DEFAULT (datetime(\'now\')), deliveryDate TEXT, items TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, status TEXT DEFAULT \'draft\', notes TEXT, createdAt TEXT DEFAULT (datetime(\'now\')), updatedAt TEXT DEFAULT (datetime(\'now\')))',
   'CREATE TABLE IF NOT EXISTS CompanySettings (id TEXT PRIMARY KEY DEFAULT \'main\', companyName TEXT, address TEXT, phone TEXT, email TEXT, website TEXT, trn TEXT, currency TEXT DEFAULT \'AED\', vatRate REAL DEFAULT 5, invoicePrefix TEXT DEFAULT \'INV\', invoiceTerms TEXT, invoiceFooter TEXT, logoUrl TEXT, financialYearStart TEXT DEFAULT \'01-01\', smtpHost TEXT, smtpPort TEXT, smtpUser TEXT, smtpPass TEXT, bankName TEXT, bankAccount TEXT, iban TEXT, bankCode TEXT, updatedAt TEXT DEFAULT (datetime(\'now\')))'
  ].forEach(sql => db.exec(sql));
  return db;
}
module.exports = { getMasterDB, getCompanyDB, getCompanyDbPath, initMasterDB, initCompanyDB };
EOF
echo "multidb.js fixed"

echo "=== Step 2: Fix db.js ==="
cat > src/services/db.js << 'EOF'
const { getMasterDB } = require('./multidb');
const db = getMasterDB();
module.exports = db;
EOF

echo "=== Step 3: Fix server bindings ==="
python3 -c "
c = open('src/index.js').read()
c = c.replace(\"const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';\", \"const HOST = '0.0.0.0';\")
c = c.replace(\"app.listen(PORT, '127.0.0.1'\", \"app.listen(PORT, '0.0.0.0'\")
open('src/index.js','w').write(c)
print('index.js fixed')
"
python3 -c "
c = open('admin-portal/server.js').read()
c = c.replace(\"const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';\", \"const HOST = '0.0.0.0';\")
c = c.replace(\"app.listen(PORT, '127.0.0.1'\", \"app.listen(PORT, '0.0.0.0'\")
open('admin-portal/server.js','w').write(c)
print('admin server.js fixed')
"

echo "=== Step 4: Install packages ==="
npm install better-sqlite3 --save 2>&1 | tail -2

echo "=== Step 5: Build admin portal ==="
cd admin-portal
rm -rf build
npm install 2>&1 | tail -2
npm run build 2>&1 | tail -3
cd ..

echo "=== Step 6: Build client ERP ==="
cd client
rm -rf build
npm install 2>&1 | tail -2
node node_modules/.bin/react-scripts build 2>&1 | tail -5
cd ..

echo "=== Step 7: Restart ==="
pm2 restart all

sleep 3
echo ""
echo "=== Status ==="
pm2 status
curl -s http://localhost:5050/api/health && echo " ERP OK"
curl -s http://localhost:5051/api/health && echo " Admin OK"

IP=$(hostname -I | awk '{print $1}')
echo ""
echo "Company ERP:   http://$IP:5050"
echo "Admin Portal:  http://$IP:5051"
