const router = require('express').Router();
const { getMasterDB, initCompanyDB, getCompanyDB } = require('../services/multidb');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'ddotsmedia-erp-secret-2026';

// ── Super Admin Auth ──────────────────────────────────────────────────────────
function superAdminAuth(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  try {
    const decoded = jwt.verify(token, SECRET);
    if (decoded.type !== 'superadmin') return res.status(403).json({ error: 'Super admin only' });
    req.superAdmin = decoded;
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
}

// ── Super Admin Login ─────────────────────────────────────────────────────────
router.post('/superadmin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getMasterDB();
    const admins = await db.$queryRawUnsafe(`SELECT * FROM SuperAdmin WHERE email=? LIMIT 1`, email);
    const admin = admins[0];
    if (!admin) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: admin.id, name: admin.name, email: admin.email, type: 'superadmin' }, SECRET, { expiresIn: '12h' });
    res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email } });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── List Companies ────────────────────────────────────────────────────────────
router.get('/', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT * FROM Company ORDER BY createdAt DESC`);
    const result = [];
    for (const co of companies) {
      try {
        const cdb = getCompanyDB(co.slug);
        const [users] = await cdb.$queryRawUnsafe(`SELECT COUNT(*) as n FROM User WHERE active=1`);
        const [invoices] = await cdb.$queryRawUnsafe(`SELECT COUNT(*) as n, COALESCE(SUM(total),0) as revenue FROM Invoice WHERE status!='cancelled'`);
        result.push({ ...co, userCount: users?.n||0, invoiceCount: invoices?.n||0, totalRevenue: invoices?.revenue||0 });
      } catch { result.push({ ...co, userCount: 0, invoiceCount: 0, totalRevenue: 0 }); }
    }
    res.json(result);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Create Company ────────────────────────────────────────────────────────────
router.post('/', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const { name, slug, email, phone, city, plan, adminEmail, adminPassword, adminName, expiryDate, modules } = req.body;
    if (!name || !slug || !adminEmail || !adminPassword) return res.status(400).json({ error: 'name, slug, adminEmail, adminPassword required' });
    // Check slug unique
    const existing = await db.$queryRawUnsafe(`SELECT id FROM Company WHERE slug=? LIMIT 1`, slug);
    if (existing.length) return res.status(400).json({ error: 'Company slug already exists' });
    const coId = uuid();
    await db.$executeRawUnsafe(`INSERT INTO Company (id,name,slug,email,phone,city,plan,active,expiryDate) VALUES (?,?,?,?,?,?,?,1,?)`,
      coId, name, slug, email||null, phone||null, city||null, plan||'business', expiryDate||null);
    // Init company DB
    const cdb = await initCompanyDB(slug);
    // Create admin user
    const hash = await bcrypt.hash(adminPassword, 10);
    const userId = uuid();
    await cdb.$executeRawUnsafe(`INSERT INTO User (id,name,email,password,role,active) VALUES (?,?,?,?,?,1)`,
      userId, adminName||'Company Admin', adminEmail, hash, 'admin');
    // Set module permissions for admin (all)
    await ensurePermissions(cdb);
    const allModules = getModulesForPlan(plan||'business');
    await cdb.$executeRawUnsafe(`INSERT OR REPLACE INTO UserPermissions (id,userId,modules,updatedAt) VALUES (?,?,?,datetime('now'))`,
      uuid(), userId, JSON.stringify(allModules));
    // Save company settings
    try {
      await cdb.$executeRawUnsafe(`INSERT OR REPLACE INTO CompanySettings (id,companyName,email,phone,city) VALUES ('main',?,?,?,?)`,
        name, email||null, phone||null, city||null);
    } catch{}
    res.json({ id: coId, slug, adminUserId: userId });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Get Single Company ────────────────────────────────────────────────────────
router.get('/:slug', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const [co] = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE slug=? LIMIT 1`, req.params.slug);
    if (!co) return res.status(404).json({ error: 'Not found' });
    const cdb = getCompanyDB(co.slug);
    const users = await cdb.$queryRawUnsafe(`SELECT id,name,email,role,active,createdAt FROM User ORDER BY name`);
    res.json({ ...co, users });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Edit Company ──────────────────────────────────────────────────────────────
router.put('/:id', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const { name, email, phone, city, plan, active, expiryDate, modules } = req.body;
    await db.$executeRawUnsafe(`UPDATE Company SET name=?,email=?,phone=?,city=?,plan=?,active=?,expiryDate=?,updatedAt=datetime('now') WHERE id=?`,
      name, email||null, phone||null, city||null, plan||'business', active!==undefined?active:1, expiryDate||null, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Delete Company ────────────────────────────────────────────────────────────
router.delete('/:id', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const [co] = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE id=? LIMIT 1`, req.params.id);
    if (!co) return res.status(404).json({ error: 'Not found' });
    // Soft delete — deactivate
    await db.$executeRawUnsafe(`UPDATE Company SET active=0,updatedAt=datetime('now') WHERE id=?`, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Hard Delete Company (permanent) ──────────────────────────────────────────
router.delete('/:id/permanent', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const [co] = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE id=? LIMIT 1`, req.params.id);
    if (!co) return res.status(404).json({ error: 'Not found' });
    await db.$executeRawUnsafe(`DELETE FROM Company WHERE id=?`, req.params.id);
    // Delete database file
    const path = require('path');
    const fs = require('fs');
    const dbPath = path.join(process.env.DB_DIR || path.join(process.cwd(),'databases'), `${co.slug}.db`);
    if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Suspend / Activate Company ────────────────────────────────────────────────
router.patch('/:id/status', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    await db.$executeRawUnsafe(`UPDATE Company SET active=?,updatedAt=datetime('now') WHERE id=?`,
      req.body.active ? 1 : 0, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Reset Company Admin Password ───────────────────────────────────────────────
router.post('/:slug/reset-password', superAdminAuth, async (req, res) => {
  try {
    const { userId, newPassword } = req.body;
    const cdb = getCompanyDB(req.params.slug);
    const hash = await bcrypt.hash(newPassword, 10);
    await cdb.$executeRawUnsafe(`UPDATE User SET password=? WHERE id=?`, hash, userId);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Login as Company (impersonate) ────────────────────────────────────────────
router.post('/:slug/login-as', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const [co] = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE slug=? AND active=1 LIMIT 1`, req.params.slug);
    if (!co) return res.status(404).json({ error: 'Company not found or inactive' });
    const cdb = getCompanyDB(co.slug);
    const users = await cdb.$queryRawUnsafe(`SELECT * FROM User WHERE role='admin' AND active=1 LIMIT 1`);
    if (!users.length) return res.status(404).json({ error: 'No admin user found' });
    const user = users[0];
    const token = jwt.sign({
      id: user.id, role: user.role, name: user.name,
      companySlug: co.slug, companyName: co.name,
      type: 'company', impersonated: true
    }, SECRET, { expiresIn: '4h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role }, company: { name: co.name, slug: co.slug, plan: co.plan } });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Get Company Stats for Dashboard ──────────────────────────────────────────
router.get('/stats/overview', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT * FROM Company`);
    const active = companies.filter(c => c.active).length;
    const suspended = companies.filter(c => !c.active).length;
    const expiringSoon = companies.filter(c => {
      if (!c.expiryDate) return false;
      const days = (new Date(c.expiryDate) - new Date()) / 86400000;
      return days >= 0 && days <= 30;
    }).length;
    const byPlan = {};
    companies.forEach(c => { byPlan[c.plan] = (byPlan[c.plan]||0) + 1; });
    res.json({ total: companies.length, active, suspended, expiringSoon, byPlan });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Module Permissions Helpers ────────────────────────────────────────────────
async function ensurePermissions(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS UserPermissions (
    id TEXT PRIMARY KEY, userId TEXT UNIQUE NOT NULL,
    modules TEXT DEFAULT '[]', updatedAt TEXT DEFAULT (datetime('now'))
  )`);
}

function getModulesForPlan(plan) {
  const PLANS = {
    starter:      ['dashboard','crm','customers','invoices','expenses','reports'],
    business:     ['dashboard','crm','crm-kanban','customers','quotations','invoices','recurring-inv','suppliers','finance-adv','products','inventory','accounts','expenses','pdc','petty-cash','vat','employees','hr','salary','reports','export','settings'],
    professional: ['dashboard','crm','crm-kanban','customers','quotations','invoices','recurring-inv','contracts','crm-advanced','crm-lifecycle','suppliers','auto-po','finance-adv','invoice-ocr','recurring','products','inventory','inv-advanced','cycle-count','warehouse','accounts','expenses','pdc','petty-cash','vat','employees','hr','salary','wps-export','performance','feedback-360','hr-lifecycle','org-chart','reports','profit-customer','report-builder','export','import','audit','users','settings'],
    enterprise:   ['*']
  };
  return PLANS[plan] || PLANS.business;
}

// ── Manage Company Users (by super admin) ─────────────────────────────────────
router.get('/:slug/users', superAdminAuth, async (req, res) => {
  try {
    const cdb = getCompanyDB(req.params.slug);
    await ensurePermissions(cdb);
    const users = await cdb.$queryRawUnsafe(`
      SELECT u.*, p.modules FROM User u
      LEFT JOIN UserPermissions p ON p.userId=u.id
      ORDER BY u.role, u.name`);
    res.json(users.map(u => ({ ...u, modules: u.modules ? JSON.parse(u.modules) : [] })));
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/:slug/users', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const [co] = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE slug=? LIMIT 1`, req.params.slug);
    const cdb = getCompanyDB(req.params.slug);
    await ensurePermissions(cdb);
    const { name, email, password, role, modules } = req.body;
    const hash = await bcrypt.hash(password||'Pass@1234', 10);
    const userId = uuid();
    await cdb.$executeRawUnsafe(`INSERT INTO User (id,name,email,password,role,active) VALUES (?,?,?,?,?,1)`,
      userId, name, email, hash, role||'staff');
    const allowedModules = modules || getModulesForPlan(co?.plan||'business');
    await cdb.$executeRawUnsafe(`INSERT OR REPLACE INTO UserPermissions (id,userId,modules,updatedAt) VALUES (?,?,?,datetime('now'))`,
      uuid(), userId, JSON.stringify(allowedModules));
    res.json({ id: userId });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
module.exports.ensurePermissions = ensurePermissions;
module.exports.getModulesForPlan = getModulesForPlan;
