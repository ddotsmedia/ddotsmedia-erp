const router = require('express').Router();
const { getMasterDB } = require('../services/multidb');
const { generateLicenseKey, signLicense, verifyLicense, getPlanFeatures, PLAN_FEATURES } = require('../services/licensing');
const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const SECRET = process.env.JWT_SECRET || 'ddotsmedia-erp-secret-2026';

// ── Super admin auth ───────────────────────────────────────────────────────────
function saAuth(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  try {
    const d = jwt.verify(token, SECRET);
    if (d.type !== 'superadmin') return res.status(403).json({ error: 'Super admin only' });
    req.admin = d;
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
}

// ── Ensure License table exists ───────────────────────────────────────────────
async function ensureLicenseTable() {
  const db = getMasterDB();
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS License (
      id TEXT PRIMARY KEY,
      companyId TEXT NOT NULL,
      licenseKey TEXT UNIQUE NOT NULL,
      licenseToken TEXT NOT NULL,
      plan TEXT NOT NULL DEFAULT 'standard',
      status TEXT NOT NULL DEFAULT 'active',
      issuedAt TEXT DEFAULT (datetime('now')),
      expiresAt TEXT,
      activatedAt TEXT,
      lastChecked TEXT,
      maxUsers INTEGER DEFAULT 5,
      maxCustomers INTEGER DEFAULT 500,
      maxInvoices INTEGER DEFAULT 1000,
      aiEnabled INTEGER DEFAULT 0,
      notes TEXT,
      createdBy TEXT
    )
  `);
}

// ── List all licenses ─────────────────────────────────────────────────────────
router.get('/', saAuth, async (req, res) => {
  try {
    await ensureLicenseTable();
    const db = getMasterDB();
    const licenses = await db.$queryRawUnsafe(`
      SELECT l.*, c.name as companyName, c.slug as companySlug
      FROM License l LEFT JOIN Company c ON l.companyId = c.id
      ORDER BY l.issuedAt DESC
    `);
    res.json(licenses);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Get license for a company ─────────────────────────────────────────────────
router.get('/company/:companyId', saAuth, async (req, res) => {
  try {
    await ensureLicenseTable();
    const db = getMasterDB();
    const rows = await db.$queryRawUnsafe(`SELECT * FROM License WHERE companyId=? ORDER BY issuedAt DESC`, req.params.companyId);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Issue new license ─────────────────────────────────────────────────────────
router.post('/issue', saAuth, async (req, res) => {
  try {
    await ensureLicenseTable();
    const { companyId, plan, expiresAt, notes } = req.body;
    if (!companyId || !plan) return res.status(400).json({ error: 'companyId and plan required' });

    const db = getMasterDB();
    const companies = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE id=?`, companyId);
    if (!companies.length) return res.status(404).json({ error: 'Company not found' });
    const company = companies[0];

    const features = getPlanFeatures(plan);
    const licenseKey = generateLicenseKey();
    const id = uuid();

    const payload = {
      licenseId: id,
      companyId,
      companySlug: company.slug,
      companyName: company.name,
      plan,
      maxUsers: features.maxUsers,
      maxCustomers: features.maxCustomers,
      maxInvoices: features.maxInvoices,
      aiEnabled: features.aiEnabled,
      issuedAt: new Date().toISOString(),
      expiresAt: expiresAt || null,
    };

    const licenseToken = signLicense(payload);

    await db.$executeRawUnsafe(`
      INSERT INTO License (id,companyId,licenseKey,licenseToken,plan,status,expiresAt,maxUsers,maxCustomers,maxInvoices,aiEnabled,notes,createdBy)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
    `, id, companyId, licenseKey, licenseToken, plan, 'active', expiresAt||null,
       features.maxUsers, features.maxCustomers, features.maxInvoices, features.aiEnabled?1:0, notes||null, req.admin.name);

    // Update company plan and expiry
    await db.$executeRawUnsafe(`UPDATE Company SET plan=?, expiryDate=?, updatedAt=datetime('now') WHERE id=?`,
      plan, expiresAt||null, companyId);

    res.json({ id, licenseKey, licenseToken, plan, payload, message: 'License issued successfully' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Renew license ─────────────────────────────────────────────────────────────
router.post('/:id/renew', saAuth, async (req, res) => {
  try {
    await ensureLicenseTable();
    const { expiresAt, plan } = req.body;
    const db = getMasterDB();
    const rows = await db.$queryRawUnsafe(`SELECT * FROM License WHERE id=?`, req.params.id);
    if (!rows.length) return res.status(404).json({ error: 'License not found' });
    const lic = rows[0];

    const newPlan = plan || lic.plan;
    const features = getPlanFeatures(newPlan);
    const companies = await db.$queryRawUnsafe(`SELECT * FROM Company WHERE id=?`, lic.companyId);
    const company = companies[0];

    const payload = {
      licenseId: lic.id,
      companyId: lic.companyId,
      companySlug: company.slug,
      companyName: company.name,
      plan: newPlan,
      maxUsers: features.maxUsers,
      maxCustomers: features.maxCustomers,
      maxInvoices: features.maxInvoices,
      aiEnabled: features.aiEnabled,
      issuedAt: new Date().toISOString(),
      expiresAt: expiresAt || null,
    };
    const licenseToken = signLicense(payload);

    await db.$executeRawUnsafe(`
      UPDATE License SET plan=?,status='active',expiresAt=?,licenseToken=?,maxUsers=?,maxCustomers=?,maxInvoices=?,aiEnabled=?,lastChecked=datetime('now') WHERE id=?
    `, newPlan, expiresAt||null, licenseToken, features.maxUsers, features.maxCustomers, features.maxInvoices, features.aiEnabled?1:0, req.params.id);

    await db.$executeRawUnsafe(`UPDATE Company SET plan=?, expiryDate=?, updatedAt=datetime('now') WHERE id=?`, newPlan, expiresAt||null, lic.companyId);

    res.json({ licenseKey: lic.licenseKey, licenseToken, plan: newPlan, expiresAt, message: 'License renewed' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Revoke license ────────────────────────────────────────────────────────────
router.patch('/:id/revoke', saAuth, async (req, res) => {
  try {
    await ensureLicenseTable();
    const db = getMasterDB();
    await db.$executeRawUnsafe(`UPDATE License SET status='revoked' WHERE id=?`, req.params.id);
    res.json({ ok: true, message: 'License revoked' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Verify license (called by client on login) ────────────────────────────────
router.post('/verify', async (req, res) => {
  try {
    const { licenseKey, companySlug } = req.body;
    await ensureLicenseTable();
    const db = getMasterDB();

    let license;
    if (licenseKey) {
      const rows = await db.$queryRawUnsafe(`SELECT * FROM License WHERE licenseKey=?`, licenseKey);
      license = rows[0];
    } else if (companySlug) {
      // Get active license for company
      const company = await db.$queryRawUnsafe(`SELECT id FROM Company WHERE slug=?`, companySlug);
      if (company.length) {
        const rows = await db.$queryRawUnsafe(`SELECT * FROM License WHERE companyId=? AND status='active' ORDER BY issuedAt DESC LIMIT 1`, company[0].id);
        license = rows[0];
      }
    }

    if (!license) return res.json({ valid: false, reason: 'No license found' });
    if (license.status === 'revoked') return res.json({ valid: false, reason: 'License revoked' });

    const result = verifyLicense(license.licenseToken);
    if (!result.valid) return res.json({ valid: false, reason: result.reason });

    // Update last checked
    await db.$executeRawUnsafe(`UPDATE License SET lastChecked=datetime('now') WHERE id=?`, license.id);

    const features = getPlanFeatures(license.plan);
    res.json({
      valid: true,
      license: {
        key: license.licenseKey,
        plan: license.plan,
        status: license.status,
        expiresAt: license.expiresAt,
        maxUsers: license.maxUsers,
        maxCustomers: license.maxCustomers,
        maxInvoices: license.maxInvoices,
        aiEnabled: license.aiEnabled === 1,
        features,
      }
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Get plan features ─────────────────────────────────────────────────────────
router.get('/plans', async (_req, res) => {
  res.json(PLAN_FEATURES);
});

// ── License stats (super admin dashboard) ─────────────────────────────────────
router.get('/stats', saAuth, async (req, res) => {
  try {
    await ensureLicenseTable();
    const db = getMasterDB();
    const [total] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM License`);
    const [active] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM License WHERE status='active'`);
    const [expiringSoon] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM License WHERE status='active' AND expiresAt IS NOT NULL AND expiresAt <= datetime('now', '+30 days')`);
    const [revoked] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM License WHERE status='revoked'`);
    const byPlan = await db.$queryRawUnsafe(`SELECT plan, COUNT(*) as n FROM License WHERE status='active' GROUP BY plan`);
    res.json({ total: total.n, active: active.n, expiringSoon: expiringSoon.n, revoked: revoked.n, byPlan });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
