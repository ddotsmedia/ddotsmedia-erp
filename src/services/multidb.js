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
  db.$queryRawUnsafe = (sql, ...params) => {
    try { return Promise.resolve(db.prepare(sql).all(...params)); }
    catch(e) { return Promise.reject(e); }
  };
  db.$executeRawUnsafe = (sql, ...params) => {
    try { return Promise.resolve(db.prepare(sql).run(...params)); }
    catch(e) { return Promise.reject(e); }
  };
  db.$exec = (sql) => {
    try { db.exec(sql); return Promise.resolve(); }
    catch(e) { return Promise.reject(e); }
  };
  return db;
}

function getMasterDB() {
  return getDB(path.join(DB_DIR, 'master.db'));
}

function getCompanyDB(slug) {
  return getDB(path.join(DB_DIR, `${slug}.db`));
}

function getCompanyDbPath(slug) {
  return path.join(DB_DIR, `${slug}.db`);
}

async function initMasterDB() {
  const db = getMasterDB();
  db.exec(`CREATE TABLE IF NOT EXISTS SuperAdmin (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS Company (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL,
    email TEXT, phone TEXT, address TEXT, city TEXT, country TEXT DEFAULT 'UAE',
    trn TEXT, logo TEXT, plan TEXT DEFAULT 'standard', active INTEGER DEFAULT 1,
    expiryDate TEXT, createdAt TEXT DEFAULT (datetime('now')),
    updatedAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS License (
    id TEXT PRIMARY KEY, companyId TEXT NOT NULL, licenseKey TEXT UNIQUE NOT NULL,
    licenseToken TEXT NOT NULL, plan TEXT NOT NULL DEFAULT 'standard',
    status TEXT NOT NULL DEFAULT 'active', issuedAt TEXT DEFAULT (datetime('now')),
    expiresAt TEXT, activatedAt TEXT, lastChecked TEXT,
    maxUsers INTEGER DEFAULT 5, maxCustomers INTEGER DEFAULT 500,
    maxInvoices INTEGER DEFAULT 1000, aiEnabled INTEGER DEFAULT 0,
    notes TEXT, createdBy TEXT
  )`);
  return db;
}

async function initCompanyDB(slug) {
  const db = getCompanyDB(slug);
  const tables = [
    `CREATE TABLE IF NOT EXISTS User (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT DEFAULT 'staff', active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS Customer (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, mobile TEXT, address TEXT, city TEXT, country TEXT DEFAULT 'UAE', trn TEXT, creditLimit REAL DEFAULT 0, balance REAL DEFAULT 0, type TEXT DEFAULT 'individual', active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS Supplier (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, address TEXT, city TEXT, country TEXT DEFAULT 'UAE', trn TEXT, balance REAL DEFAULT 0, active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS Product (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, description TEXT, category TEXT, unit TEXT DEFAULT 'pcs', costPrice REAL DEFAULT 0, sellPrice REAL DEFAULT 0, vatRate REAL DEFAULT 5, stock REAL DEFAULT 0, minStock REAL DEFAULT 0, active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS Invoice (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, customerId TEXT NOT NULL, date TEXT DEFAULT (datetime('now')), dueDate TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, paid REAL DEFAULT 0, status TEXT DEFAULT 'draft', notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS InvoiceItem (id TEXT PRIMARY KEY, invoiceId TEXT NOT NULL, productId TEXT, description TEXT NOT NULL, qty REAL NOT NULL, unitPrice REAL NOT NULL, vatRate REAL DEFAULT 5, vatAmount REAL DEFAULT 0, total REAL NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS Payment (id TEXT PRIMARY KEY, invoiceId TEXT, customerId TEXT, amount REAL NOT NULL, method TEXT DEFAULT 'cash', reference TEXT, date TEXT DEFAULT (datetime('now')), notes TEXT, createdAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS Bill (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, supplierId TEXT NOT NULL, date TEXT DEFAULT (datetime('now')), dueDate TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, paid REAL DEFAULT 0, status TEXT DEFAULT 'pending', notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS BillItem (id TEXT PRIMARY KEY, billId TEXT NOT NULL, productId TEXT, description TEXT NOT NULL, qty REAL NOT NULL, unitPrice REAL NOT NULL, vatRate REAL DEFAULT 5, vatAmount REAL DEFAULT 0, total REAL NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS Employee (id TEXT PRIMARY KEY, empNo TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, designation TEXT, department TEXT, nationality TEXT, passportNo TEXT, passportExpiry TEXT, emiratesId TEXT, emiratesExpiry TEXT, visaNo TEXT, visaExpiry TEXT, labourCard TEXT, labourExpiry TEXT, basicSalary REAL DEFAULT 0, housing REAL DEFAULT 0, transport REAL DEFAULT 0, otherAllowance REAL DEFAULT 0, joiningDate TEXT, active INTEGER DEFAULT 1, notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS Salary (id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, month TEXT NOT NULL, basicSalary REAL NOT NULL, housing REAL DEFAULT 0, transport REAL DEFAULT 0, otherAllow REAL DEFAULT 0, otDays REAL DEFAULT 0, otAmount REAL DEFAULT 0, deductions REAL DEFAULT 0, netSalary REAL NOT NULL, status TEXT DEFAULT 'pending', paidDate TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS PDCCheque (id TEXT PRIMARY KEY, type TEXT NOT NULL, party TEXT NOT NULL, chequeNo TEXT NOT NULL, bank TEXT NOT NULL, amount REAL NOT NULL, chequeDate TEXT NOT NULL, status TEXT DEFAULT 'pending', notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS Expense (id TEXT PRIMARY KEY, category TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, vatAmount REAL DEFAULT 0, date TEXT DEFAULT (datetime('now')), payMethod TEXT DEFAULT 'cash', reference TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS VATReturn (id TEXT PRIMARY KEY, period TEXT NOT NULL, fromDate TEXT NOT NULL, toDate TEXT NOT NULL, salesVAT REAL DEFAULT 0, purchaseVAT REAL DEFAULT 0, netVAT REAL DEFAULT 0, status TEXT DEFAULT 'draft', filedDate TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS PettyCash (id TEXT PRIMARY KEY, type TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, category TEXT, date TEXT DEFAULT (datetime('now')), approvedBy TEXT, createdAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS LPO (id TEXT PRIMARY KEY, number TEXT UNIQUE NOT NULL, supplier TEXT, date TEXT DEFAULT (datetime('now')), deliveryDate TEXT, items TEXT, subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0, status TEXT DEFAULT 'draft', notes TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`,
    `CREATE TABLE IF NOT EXISTS CompanySettings (id TEXT PRIMARY KEY DEFAULT 'main', companyName TEXT, address TEXT, phone TEXT, email TEXT, website TEXT, trn TEXT, currency TEXT DEFAULT 'AED', vatRate REAL DEFAULT 5, invoicePrefix TEXT DEFAULT 'INV', invoiceTerms TEXT, invoiceFooter TEXT, logoUrl TEXT, financialYearStart TEXT DEFAULT '01-01', updatedAt TEXT DEFAULT (datetime('now')))`,
  ];
  for (const sql of tables) db.exec(sql);
  return db;
}

module.exports = { getMasterDB, getCompanyDB, getCompanyDbPath, initMasterDB, initCompanyDB };
