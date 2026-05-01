const router = require('express').Router();
const { getMasterDB, initCompanyDB } = require('../services/multidb');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');

// Middleware: super admin only
function superAdminAuth(req, res, next) {
  const jwt = require('jsonwebtoken');
  const SECRET = process.env.JWT_SECRET || 'ddotsmedia-erp-secret-2026';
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
    const admins = await db.$queryRawUnsafe(`SELECT * FROM SuperAdmin WHERE email = ? LIMIT 1`, email);
    const admin = admins[0];
    if (!admin) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const jwt = require('jsonwebtoken');
    const SECRET = process.env.JWT_SECRET || 'ddotsmedia-erp-secret-2026';
    const token = jwt.sign({ id: admin.id, name: admin.name, email: admin.email, type: 'superadmin' }, SECRET, { expiresIn: '12h' });
    res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── List all companies ────────────────────────────────────────────────────────
router.get('/', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT * FROM Company ORDER BY name ASC`);
    res.json(companies);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Create new company ────────────────────────────────────────────────────────
router.post('/', superAdminAuth, async (req, res) => {
  try {
    const { name, email, phone, address, city, trn, plan, expiryDate, adminName, adminEmail, adminPassword } = req.body;
    if (!name || !adminEmail || !adminPassword) return res.status(400).json({ error: 'name, adminEmail, adminPassword required' });

    // Generate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').substring(0, 30) + '-' + Date.now().toString(36);
    const id = uuid();

    const db = getMasterDB();

    // Check slug unique
    const existing = await db.$queryRawUnsafe(`SELECT id FROM Company WHERE slug = ?`, slug);
    if (existing.length > 0) return res.status(400).json({ error: 'Company slug conflict, try again' });

    // Insert company
    await db.$executeRawUnsafe(
      `INSERT INTO Company (id, name, slug, email, phone, address, city, trn, plan, expiryDate) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      id, name, slug, email||null, phone||null, address||null, city||null, trn||null, plan||'standard', expiryDate||null
    );

    // Init company DB with all tables
    const companyDb = await initCompanyDB(slug);

    // Create admin user for this company
    const hash = await bcrypt.hash(adminPassword, 10);
    const userId = uuid();
    await companyDb.$executeRawUnsafe(
      `INSERT INTO User (id, name, email, password, role) VALUES (?,?,?,?,?)`,
      userId, adminName||'Admin', adminEmail, hash, 'admin'
    );

    res.json({ id, name, slug, message: `Company created. Login: ${adminEmail} / ${adminPassword}` });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Update company ────────────────────────────────────────────────────────────
router.put('/:id', superAdminAuth, async (req, res) => {
  try {
    const { name, email, phone, address, city, trn, plan, active, expiryDate } = req.body;
    const db = getMasterDB();
    await db.$executeRawUnsafe(
      `UPDATE Company SET name=?, email=?, phone=?, address=?, city=?, trn=?, plan=?, active=?, expiryDate=?, updatedAt=datetime('now') WHERE id=?`,
      name, email||null, phone||null, address||null, city||null, trn||null, plan||'standard', active?1:0, expiryDate||null, req.params.id
    );
    const rows = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE id = ?`, req.params.id);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Get single company stats ──────────────────────────────────────────────────
router.get('/:id/stats', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const rows = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE id = ?`, req.params.id);
    const company = rows[0];
    if (!company) return res.status(404).json({ error: 'Not found' });

    const { getCompanyDB } = require('../services/multidb');
    const cdb = getCompanyDB(company.slug);

    const [customers, invoices, employees] = await Promise.all([
      cdb.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Customer WHERE active=1`),
      cdb.$queryRawUnsafe(`SELECT COUNT(*) as n, SUM(total) as revenue FROM Invoice WHERE status != 'cancelled'`),
      cdb.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Employee WHERE active=1`),
    ]);

    res.json({
      company,
      customers: customers[0]?.n || 0,
      invoices: invoices[0]?.n || 0,
      revenue: invoices[0]?.revenue || 0,
      employees: employees[0]?.n || 0,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Deactivate company ────────────────────────────────────────────────────────
router.patch('/:id/toggle', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const rows = await db.$queryRawUnsafe(`SELECT active FROM Company WHERE id = ?`, req.params.id);
    const newActive = rows[0]?.active ? 0 : 1;
    await db.$executeRawUnsafe(`UPDATE Company SET active=? WHERE id=?`, newActive, req.params.id);
    res.json({ active: newActive === 1 });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;

// ── List users for a company ──────────────────────────────────────────────────
router.get('/:id/users', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT slug FROM Company WHERE id=?`, req.params.id);
    if (!companies.length) return res.status(404).json({ error: 'Company not found' });
    const { getCompanyDB } = require('../services/multidb');
    const cdb = getCompanyDB(companies[0].slug);
    const users = await cdb.$queryRawUnsafe(`SELECT id, name, email, role, active, createdAt FROM User ORDER BY name`);
    res.json(users);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Add user to a company ─────────────────────────────────────────────────────
router.post('/:id/users', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT slug FROM Company WHERE id=?`, req.params.id);
    if (!companies.length) return res.status(404).json({ error: 'Company not found' });
    const { getCompanyDB } = require('../services/multidb');
    const bcrypt = require('bcryptjs');
    const { v4: uuid } = require('uuid');
    const cdb = getCompanyDB(companies[0].slug);
    const { name, email, password, role } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const id = uuid();
    await cdb.$executeRawUnsafe(
      `INSERT INTO User (id,name,email,password,role) VALUES (?,?,?,?,?)`,
      id, name, email, hash, role || 'staff'
    );
    res.json({ id, name, email, role });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Update user credentials ───────────────────────────────────────────────────
router.put('/:id/users/:userId', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT slug FROM Company WHERE id=?`, req.params.id);
    if (!companies.length) return res.status(404).json({ error: 'Company not found' });
    const { getCompanyDB } = require('../services/multidb');
    const cdb = getCompanyDB(companies[0].slug);
    const { name, email, password, role, active } = req.body;

    if (password) {
      const bcrypt = require('bcryptjs');
      const hash = await bcrypt.hash(password, 10);
      await cdb.$executeRawUnsafe(
        `UPDATE User SET name=?,email=?,password=?,role=?,active=?,updatedAt=datetime('now') WHERE id=?`,
        name, email, hash, role, active?1:0, req.params.userId
      );
    } else {
      await cdb.$executeRawUnsafe(
        `UPDATE User SET name=?,email=?,role=?,active=?,updatedAt=datetime('now') WHERE id=?`,
        name, email, role, active?1:0, req.params.userId
      );
    }
    const [user] = await cdb.$queryRawUnsafe(`SELECT id,name,email,role,active FROM User WHERE id=?`, req.params.userId);
    res.json(user);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Delete/deactivate user ────────────────────────────────────────────────────
router.delete('/:id/users/:userId', superAdminAuth, async (req, res) => {
  try {
    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT slug FROM Company WHERE id=?`, req.params.id);
    if (!companies.length) return res.status(404).json({ error: 'Company not found' });
    const { getCompanyDB } = require('../services/multidb');
    const cdb = getCompanyDB(companies[0].slug);
    await cdb.$executeRawUnsafe(`UPDATE User SET active=0 WHERE id=?`, req.params.userId);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
