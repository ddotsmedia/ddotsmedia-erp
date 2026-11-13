const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getMasterDB, getCompanyDB } = require('../services/multidb');
const { v4: uuid } = require('uuid');
const SECRET = process.env.JWT_SECRET;

router.post('/login', async (req, res) => {
  try {
    const { email, password, companySlug: slugFromBody } = req.body;
    let companySlug = slugFromBody;
    if (!companySlug) {
      // Auto-detect company by scanning all companies for matching email
      try {
        const masterDB = require('../services/multidb').getMasterDB();
        const allCompanies = await masterDB.$queryRawUnsafe(`SELECT slug FROM Company WHERE active=1`);
        const { getCompanyDB } = require('../services/multidb');
        for (const co of allCompanies) {
          try {
            const db = getCompanyDB(co.slug);
            const u = await db.$queryRawUnsafe(`SELECT id FROM User WHERE email=? AND active=1 LIMIT 1`, email);
            if (u.length > 0) { companySlug = co.slug; break; }
          } catch (e) {}
        }
      } catch (e) {}
      if (!companySlug) return res.status(401).json({ error: 'Invalid email or password' });
    }
    const masterDB = getMasterDB();
    const companies = await masterDB.$queryRawUnsafe(`SELECT * FROM Company WHERE slug=? AND active=1 LIMIT 1`, companySlug);
    if (!companies.length) return res.status(401).json({ error: 'Company not found or inactive' });
    const company = companies[0];
    if (company.expiryDate && new Date(company.expiryDate) < new Date()) return res.status(401).json({ error: 'Subscription expired' });
    const db = getCompanyDB(companySlug);
    const users = await db.$queryRawUnsafe(`SELECT * FROM User WHERE email=? AND active=1 LIMIT 1`, email);
    const user = users[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    // Get module permissions
    let modules = ['*'];
    if (user.role !== 'admin') {
      try {
        await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS UserPermissions (id TEXT PRIMARY KEY, userId TEXT UNIQUE NOT NULL, modules TEXT DEFAULT '[]', updatedAt TEXT DEFAULT (datetime('now')))`);
        const [perm] = await db.$queryRawUnsafe(`SELECT modules FROM UserPermissions WHERE userId=? LIMIT 1`, user.id);
        if (perm) modules = JSON.parse(perm.modules);
      } catch { modules = ['*']; }
    }
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name, companySlug, companyName: company.name, type: 'company' }, SECRET, { expiresIn: '12h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role }, company: { name: company.name, slug: company.slug, plan: company.plan }, modules });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/companies', async (_req, res) => {
  try {
    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT id, name, slug, city, plan FROM Company WHERE active=1 ORDER BY name ASC`);
    res.json(companies);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', async (req, res) => {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  try { res.json(jwt.verify(token, SECRET)); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, companySlug } = req.body;
    const db = getCompanyDB(companySlug);
    const hash = await bcrypt.hash(password, 10);
    const id = uuid();
    await db.$executeRawUnsafe(`INSERT INTO User (id,name,email,password,role) VALUES (?,?,?,?,?)`, id, name, email, hash, role||'staff');
    res.json({ id, name, email, role });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;

// ── License check endpoint (called on app load) ───────────────────────────────
router.get('/license-status', async (req, res) => {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  try {
    const decoded = jwt.verify(token, SECRET);
    if (!decoded.companySlug) return res.json({ plan: 'standard', features: {} });

    const { getMasterDB } = require('../services/multidb');
    const { getPlanFeatures } = require('../services/licensing');
    const db = getMasterDB();

    const company = await db.$queryRawUnsafe(`SELECT plan, active, expiryDate FROM Company WHERE slug=? LIMIT 1`, decoded.companySlug);
    if (!company.length) return res.status(404).json({ error: 'Company not found' });

    const co = company[0];
    const expired = co.expiryDate && new Date(co.expiryDate) < new Date();
    const features = getPlanFeatures(co.plan);

    // Get active license details
    const licenses = await db.$queryRawUnsafe(
      `SELECT * FROM License WHERE companyId=(SELECT id FROM Company WHERE slug=?) AND status='active' ORDER BY issuedAt DESC LIMIT 1`,
      decoded.companySlug
    ).catch(() => []);
    const license = licenses[0];

    res.json({
      plan: co.plan,
      active: co.active === 1 || co.active === true,
      expired,
      expiryDate: co.expiryDate,
      features,
      license: license ? {
        key: license.licenseKey,
        maxUsers: license.maxUsers,
        maxCustomers: license.maxCustomers,
        maxInvoices: license.maxInvoices,
        aiEnabled: license.aiEnabled === 1,
        expiresAt: license.expiresAt,
      } : null,
    });
  } catch { res.status(401).json({ error: 'Invalid token' }); }
});

// ── Demo auto-login ───────────────────────────────────────────────────────────
router.post('/demo-login', async (req, res) => {
  try {
    const masterDB = getMasterDB();
    // Find or create demo company
    let companies = await masterDB.$queryRawUnsafe(
      `SELECT * FROM Company WHERE slug='demo-company' AND active=1 LIMIT 1`
    );
    if (!companies.length) {
      return res.status(404).json({ error: 'Demo company not found. Run RESET_DB.bat first.' });
    }
    const company = companies[0];
    const { getCompanyDB } = require('../services/multidb');
    const db = getCompanyDB('demo-company');
    // Find demo admin
    const users = await db.$queryRawUnsafe(
      `SELECT * FROM User WHERE role='admin' AND active=1 LIMIT 1`
    );
    if (!users.length) return res.status(404).json({ error: 'Demo user not found' });
    const user = users[0];
    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name, companySlug: 'demo-company', companyName: company.name, type: 'company' },
      SECRET,
      { expiresIn: '12h' }
    );
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      company: { name: company.name, slug: company.slug, plan: company.plan }
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── User Management ────────────────────────────────────────────────────────────
const authMiddleware = require('../middleware/auth');

router.get('/users', authMiddleware, async (req, res) => {
  try {
    const users = await req.db.$queryRawUnsafe(`SELECT id,name,email,role,active,createdAt FROM User ORDER BY name`);
    res.json(users);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/users', authMiddleware, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password required' });
    const hash = await bcrypt.hash(password, 10);
    const id = require('uuid').v4();
    await req.db.$executeRawUnsafe(`INSERT INTO User (id,name,email,password,role) VALUES (?,?,?,?,?)`, id, name, email, hash, role||'staff');
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/users/:id', authMiddleware, async (req, res) => {
  try {
    await req.db.$executeRawUnsafe(`UPDATE User SET active=? WHERE id=?`, req.body.active, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/users/:id/password', authMiddleware, async (req, res) => {
  try {
    const hash = await bcrypt.hash(req.body.password, 10);
    await req.db.$executeRawUnsafe(`UPDATE User SET password=? WHERE id=?`, hash, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const [user] = await req.db.$queryRawUnsafe(`SELECT * FROM User WHERE id=?`, req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(400).json({ error: 'Current password is incorrect' });
    const hash = await bcrypt.hash(newPassword, 10);
    await req.db.$executeRawUnsafe(`UPDATE User SET password=? WHERE id=?`, hash, req.user.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});
