// Safe migration runner — only adds new columns/tables, never drops anything
const { getMasterDB, initMasterDB } = require('../src/services/multidb');
const fs = require('fs');
const path = require('path');

async function migrate() {
  console.log('Running database migrations...');
  await initMasterDB();
  const db = getMasterDB();

  // Add new columns safely (ALTER TABLE IF NOT EXISTS equivalent for SQLite)
  const migrations = [
    // License table (created on demand in route, but ensure it exists)
    `CREATE TABLE IF NOT EXISTS License (
      id TEXT PRIMARY KEY, companyId TEXT NOT NULL, licenseKey TEXT UNIQUE NOT NULL,
      licenseToken TEXT NOT NULL, plan TEXT NOT NULL DEFAULT 'standard',
      status TEXT NOT NULL DEFAULT 'active', issuedAt TEXT DEFAULT (datetime('now')),
      expiresAt TEXT, activatedAt TEXT, lastChecked TEXT,
      maxUsers INTEGER DEFAULT 5, maxCustomers INTEGER DEFAULT 500,
      maxInvoices INTEGER DEFAULT 1000, aiEnabled INTEGER DEFAULT 0,
      notes TEXT, createdBy TEXT
    )`,
    // Add any new columns to Company table
    `CREATE TABLE IF NOT EXISTS Company (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL,
      email TEXT, phone TEXT, address TEXT, city TEXT, country TEXT DEFAULT 'UAE',
      trn TEXT, logo TEXT, plan TEXT DEFAULT 'standard', active INTEGER DEFAULT 1,
      expiryDate TEXT, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS SuperAdmin (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL, createdAt TEXT DEFAULT (datetime('now'))
    )`,
  ];

  let ran = 0;
  for (const sql of migrations) {
    try {
      await db.$executeRawUnsafe(sql);
      ran++;
    } catch (e) {
      console.error('Migration warning:', e.message);
    }
  }

  // Also migrate all existing company databases
  const DB_DIR = process.env.DB_DIR || path.join(process.cwd(), 'databases');
  if (fs.existsSync(DB_DIR)) {
    const files = fs.readdirSync(DB_DIR).filter(f => f.endsWith('.db') && f !== 'master.db');
    const { initCompanyDB } = require('../src/services/multidb');
    for (const file of files) {
      const slug = file.replace('.db', '');
      try {
        await initCompanyDB(slug);
        console.log(`  ✓ Migrated company: ${slug}`);
      } catch (e) {
        console.error(`  ✗ Failed: ${slug} — ${e.message}`);
      }
    }
  }

  console.log(`Migrations complete (${ran} statements run)`);
  process.exit(0);
}

migrate().catch(e => { console.error('Migration failed:', e.message); process.exit(1); });
