const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS LoyaltyPoint (
    id TEXT PRIMARY KEY, customerId TEXT NOT NULL,
    points INTEGER DEFAULT 0, type TEXT DEFAULT 'earned',
    description TEXT, reference TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS WebLead (
    id TEXT PRIMARY KEY, name TEXT, email TEXT, phone TEXT,
    company TEXT, message TEXT, source TEXT DEFAULT 'web',
    status TEXT DEFAULT 'new', createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Customer Lifetime Value ───────────────────────────────────────────────────
router.get('/clv', auth, async (req, res) => {
  try {
    const db = req.db;
    const customers = await db.$queryRawUnsafe(
      `SELECT c.*, 
       (SELECT SUM(total) FROM Invoice WHERE customerId=c.id AND status!='cancelled') as totalRevenue,
       (SELECT COUNT(*) FROM Invoice WHERE customerId=c.id AND status!='cancelled') as invoiceCount,
       (SELECT MIN(date) FROM Invoice WHERE customerId=c.id) as firstPurchase,
       (SELECT MAX(date) FROM Invoice WHERE customerId=c.id) as lastPurchase
       FROM Customer c WHERE c.active=1 ORDER BY totalRevenue DESC NULLS LAST LIMIT 50`
    );
    const result = customers.map(c => {
      const months = c.firstPurchase
        ? Math.max(1, (new Date()-new Date(c.firstPurchase))/(30*86400000))
        : 1;
      const monthlyAvg = (c.totalRevenue||0) / months;
      const clv = monthlyAvg * 24; // 2-year CLV estimate
      return { ...c, monthlyAvg: Math.round(monthlyAvg*100)/100, clv: Math.round(clv*100)/100, months: Math.round(months) };
    });
    res.json(result);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Loyalty Program ───────────────────────────────────────────────────────────
router.get('/loyalty/:customerId', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(`SELECT * FROM LoyaltyPoint WHERE customerId=? ORDER BY createdAt DESC`, req.params.customerId);
  const total = rows.filter(r=>r.type==='earned').reduce((s,r)=>s+r.points,0) - rows.filter(r=>r.type==='redeemed').reduce((s,r)=>s+r.points,0);
  res.json({ points: rows, balance: total });
});

router.post('/loyalty', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { customerId, points, type, description, reference } = req.body;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO LoyaltyPoint (id,customerId,points,type,description,reference) VALUES (?,?,?,?,?,?)`,
      id, customerId, points||0, type||'earned', description||null, reference||null);
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// Award points on invoice payment
router.post('/loyalty/award/:invoiceId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const db = req.db;
    const [inv] = await db.$queryRawUnsafe(`SELECT * FROM Invoice WHERE id=?`, req.params.invoiceId);
    if (!inv) return res.status(404).json({ error: 'Invoice not found' });
    const points = Math.floor((inv.total||0) / 10); // 1 point per AED 10
    const id = uuid();
    await db.$executeRawUnsafe(`INSERT INTO LoyaltyPoint (id,customerId,points,type,description,reference) VALUES (?,?,?,?,?,?)`,
      id, inv.customerId, points, 'earned', `Points for invoice ${inv.number}`, inv.number);
    res.json({ points, message: `${points} loyalty points awarded` });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Web Lead Capture ──────────────────────────────────────────────────────────
router.get('/web-leads', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM WebLead ORDER BY createdAt DESC`));
});

// Public endpoint (no auth) for web form submissions
router.post('/web-leads/submit', async (req, res) => {
  try {
    const companySlug = req.headers['x-company-slug'];
    if (!companySlug) return res.status(400).json({ error: 'Company slug required in header' });
    const { getCompanyDB } = require('../services/multidb');
    const db = getCompanyDB(companySlug);
    await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS WebLead (
      id TEXT PRIMARY KEY, name TEXT, email TEXT, phone TEXT, company TEXT, message TEXT, source TEXT DEFAULT 'web', status TEXT DEFAULT 'new', createdAt TEXT DEFAULT (datetime('now'))
    )`);
    const id = uuid();
    const { name, email, phone, company, message } = req.body;
    await db.$executeRawUnsafe(`INSERT INTO WebLead (id,name,email,phone,company,message) VALUES (?,?,?,?,?,?)`,
      id, name||null, email||null, phone||null, company||null, message||null);
    res.json({ ok: true, message: 'Thank you! We will contact you soon.' });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.patch('/web-leads/:id/convert', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const db = req.db;
    const [lead] = await db.$queryRawUnsafe(`SELECT * FROM WebLead WHERE id=?`, req.params.id);
    if (!lead) return res.status(404).json({ error: 'Not found' });
    // Add to CRM leads
    await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Lead (id TEXT PRIMARY KEY, name TEXT, company TEXT, email TEXT, phone TEXT, source TEXT DEFAULT 'web', status TEXT DEFAULT 'new', estimatedValue REAL DEFAULT 0, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`).catch(()=>{});
    await db.$executeRawUnsafe(`INSERT INTO Lead (id,name,company,email,phone,source) VALUES (?,?,?,?,?,?)`,
      uuid(), lead.name||'', lead.company||'', lead.email||'', lead.phone||'', 'web');
    await db.$executeRawUnsafe(`UPDATE WebLead SET status='converted' WHERE id=?`, lead.id);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
