const router = require('express').Router();
const auth = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS CompanySettings (
    id TEXT PRIMARY KEY DEFAULT 'main', companyName TEXT, address TEXT, phone TEXT,
    email TEXT, website TEXT, trn TEXT, currency TEXT DEFAULT 'AED',
    vatRate REAL DEFAULT 5, invoicePrefix TEXT DEFAULT 'INV',
    invoiceTerms TEXT, invoiceFooter TEXT, logoUrl TEXT,
    financialYearStart TEXT DEFAULT '01-01',
    updatedAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Company Settings ──────────────────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(`SELECT * FROM CompanySettings WHERE id='main' LIMIT 1`);
  res.json(rows[0] || {});
});

router.post('/', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const existing = await req.db.$queryRawUnsafe(`SELECT id FROM CompanySettings WHERE id='main' LIMIT 1`);
    const { companyName, address, phone, email, website, trn, currency, vatRate,
            invoicePrefix, invoiceTerms, invoiceFooter, financialYearStart } = req.body;
    if (existing.length) {
      await req.db.$executeRawUnsafe(
        `UPDATE CompanySettings SET companyName=?,address=?,phone=?,email=?,website=?,trn=?,
         currency=?,vatRate=?,invoicePrefix=?,invoiceTerms=?,invoiceFooter=?,
         financialYearStart=?,updatedAt=datetime('now') WHERE id='main'`,
        companyName||null, address||null, phone||null, email||null, website||null, trn||null,
        currency||'AED', vatRate||5, invoicePrefix||'INV', invoiceTerms||null,
        invoiceFooter||null, financialYearStart||'01-01'
      );
    } else {
      await req.db.$executeRawUnsafe(
        `INSERT INTO CompanySettings (id,companyName,address,phone,email,website,trn,currency,vatRate,invoicePrefix,invoiceTerms,invoiceFooter,financialYearStart)
         VALUES ('main',?,?,?,?,?,?,?,?,?,?,?,?)`,
        companyName||null, address||null, phone||null, email||null, website||null, trn||null,
        currency||'AED', vatRate||5, invoicePrefix||'INV', invoiceTerms||null,
        invoiceFooter||null, financialYearStart||'01-01'
      );
    }
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── User Management within company ────────────────────────────────────────────
router.get('/users', auth, async (req, res) => {
  const rows = await req.db.$queryRawUnsafe(
    `SELECT id, name, email, role, active, createdAt FROM User ORDER BY name`
  );
  res.json(rows);
});

router.post('/users', auth, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO User (id,name,email,password,role) VALUES (?,?,?,?,?)`,
      id, name, email, hash, role||'staff'
    );
    res.json({ id, name, email, role });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.put('/users/:id', auth, async (req, res) => {
  try {
    const { name, email, role, active, password } = req.body;
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      await req.db.$executeRawUnsafe(
        `UPDATE User SET name=?,email=?,role=?,active=?,password=?,updatedAt=datetime('now') WHERE id=?`,
        name, email, role, active?1:0, hash, req.params.id
      );
    } else {
      await req.db.$executeRawUnsafe(
        `UPDATE User SET name=?,email=?,role=?,active=?,updatedAt=datetime('now') WHERE id=?`,
        name, email, role, active?1:0, req.params.id
      );
    }
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Change own password ───────────────────────────────────────────────────────
router.post('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const [user] = await req.db.$queryRawUnsafe(`SELECT * FROM User WHERE id=?`, req.user.id);
    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return res.status(400).json({ error: 'Current password incorrect' });
    const hash = await bcrypt.hash(newPassword, 10);
    await req.db.$executeRawUnsafe(`UPDATE User SET password=? WHERE id=?`, hash, req.user.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
