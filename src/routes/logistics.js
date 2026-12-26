const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

// Logistics jobs: shipment/job reference, milestones, job-wise costing and margin.
const STATUSES = ['booked', 'pickup', 'in_transit', 'arrived', 'delivered', 'on_hold', 'cancelled'];
const MODES = ['road', 'air', 'sea', 'courier', 'multimodal'];
const MIN_MARGIN_PCT = 10; // jobs below this gross margin are flagged

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS LogisticsJob (
    id TEXT PRIMARY KEY, code TEXT UNIQUE, customerId TEXT, deliveryCustomer TEXT,
    mode TEXT DEFAULT 'road', origin TEXT, destination TEXT, consignee TEXT,
    pieces REAL DEFAULT 0, weightKg REAL DEFAULT 0, cbm REAL DEFAULT 0,
    status TEXT DEFAULT 'booked', eta TEXT, deliveredAt TEXT, podRef TEXT, notes TEXT,
    createdAt TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS JobCost (
    id TEXT PRIMARY KEY, jobId TEXT, type TEXT, supplier TEXT, description TEXT,
    amount REAL DEFAULT 0, createdAt TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS JobRevenue (
    id TEXT PRIMARY KEY, jobId TEXT, description TEXT, amount REAL DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS JobMilestone (
    id TEXT PRIMARY KEY, jobId TEXT, status TEXT, note TEXT,
    at TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`ALTER TABLE LogisticsJob ADD COLUMN deliveryCustomerId TEXT`).catch(() => {}); // already exists after first run
}

const JOB_FIELDS = ['customerId', 'deliveryCustomerId', 'deliveryCustomer', 'mode', 'origin', 'destination', 'consignee',
  'pieces', 'weightKg', 'cbm', 'eta', 'podRef', 'notes'];
const NUMERIC = ['pieces', 'weightKg', 'cbm'];

function pick(body, fields) {
  const out = {};
  for (const f of fields) if (body[f] !== undefined) out[f] = body[f];
  return out;
}

function amountOf(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

function withTotals(j) {
  const revenue = Math.round((Number(j.revenue) || 0) * 100) / 100;
  const cost = Math.round((Number(j.cost) || 0) * 100) / 100;
  const profit = Math.round((revenue - cost) * 100) / 100;
  const marginPct = revenue > 0 ? Math.round((profit / revenue) * 10000) / 100 : null;
  return { ...j, revenue, cost, profit, marginPct,
    marginFlag: marginPct !== null && marginPct < MIN_MARGIN_PCT };
}

async function nextCode(db) {
  const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) AS n FROM LogisticsJob`);
  return `LJ-${new Date().getFullYear()}-${String((cnt.n || 0) + 1).padStart(4, '0')}`;
}

async function addMilestone(db, jobId, status, note) {
  await db.$executeRawUnsafe(`INSERT INTO JobMilestone (id,jobId,status,note) VALUES (?,?,?,?)`,
    uuid(), jobId, status, note || null);
}

router.get('/jobs', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const where = req.query.status && req.query.status !== 'all' ? `WHERE j.status=?` : '';
    const args = where ? [req.query.status] : [];
    const rows = await req.db.$queryRawUnsafe(`SELECT j.*, c.name AS customerName,
        (SELECT COALESCE(SUM(amount),0) FROM JobRevenue r WHERE r.jobId=j.id) AS revenue,
        (SELECT COALESCE(SUM(amount),0) FROM JobCost k WHERE k.jobId=j.id) AS cost
      FROM LogisticsJob j LEFT JOIN Customer c ON c.id=j.customerId ${where}
      ORDER BY j.createdAt DESC`, ...args);
    res.json(rows.map(withTotals));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/jobs/:id', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [j] = await req.db.$queryRawUnsafe(`SELECT j.*, c.name AS customerName,
        (SELECT COALESCE(SUM(amount),0) FROM JobRevenue r WHERE r.jobId=j.id) AS revenue,
        (SELECT COALESCE(SUM(amount),0) FROM JobCost k WHERE k.jobId=j.id) AS cost
      FROM LogisticsJob j LEFT JOIN Customer c ON c.id=j.customerId WHERE j.id=?`, req.params.id);
    if (!j) return res.status(404).json({ error: 'Job not found' });
    const costs = await req.db.$queryRawUnsafe(`SELECT * FROM JobCost WHERE jobId=? ORDER BY createdAt`, req.params.id);
    const revenues = await req.db.$queryRawUnsafe(`SELECT * FROM JobRevenue WHERE jobId=? ORDER BY createdAt`, req.params.id);
    const milestones = await req.db.$queryRawUnsafe(`SELECT * FROM JobMilestone WHERE jobId=? ORDER BY at`, req.params.id);
    res.json({ ...withTotals(j), costs, revenues, milestones });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/jobs', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, JOB_FIELDS);
    if (!d.customerId && !d.deliveryCustomer && !d.deliveryCustomerId) return res.status(400).json({ error: 'Customer or delivery customer is required' });
    const mode = d.mode || 'road';
    if (!MODES.includes(mode)) return res.status(400).json({ error: 'Invalid mode' });
    for (const f of NUMERIC) if (d[f] !== undefined && amountOf(d[f]) === null) return res.status(400).json({ error: `Invalid ${f}` });
    const id = uuid();
    const code = await nextCode(req.db);
    await req.db.$executeRawUnsafe(
      `INSERT INTO LogisticsJob (id,code,customerId,deliveryCustomerId,deliveryCustomer,mode,origin,destination,consignee,pieces,weightKg,cbm,eta,podRef,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      id, code, d.customerId || null, d.deliveryCustomerId || null, d.deliveryCustomer || null, mode, d.origin || null, d.destination || null,
      d.consignee || null, Number(d.pieces) || 0, Number(d.weightKg) || 0, Number(d.cbm) || 0,
      d.eta || null, d.podRef || null, d.notes || null);
    await addMilestone(req.db, id, 'booked', 'Job created');
    res.json({ id, code });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.patch('/jobs/:id', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, JOB_FIELDS);
    for (const f of NUMERIC) if (d[f] !== undefined && amountOf(d[f]) === null) return res.status(400).json({ error: `Invalid ${f}` });
    if (d.mode !== undefined && !MODES.includes(d.mode)) return res.status(400).json({ error: 'Invalid mode' });
    const keys = Object.keys(d);
    if (!keys.length) return res.json({ ok: true });
    await req.db.$executeRawUnsafe(`UPDATE LogisticsJob SET ${keys.map(k => `${k}=?`).join(',')} WHERE id=?`,
      ...keys.map(k => d[k]), req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.patch('/jobs/:id/status', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { status, note } = req.body;
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const [j] = await req.db.$queryRawUnsafe(`SELECT id FROM LogisticsJob WHERE id=?`, req.params.id);
    if (!j) return res.status(404).json({ error: 'Job not found' });
    await req.db.$executeRawUnsafe(
      `UPDATE LogisticsJob SET status=?, deliveredAt=CASE WHEN ?='delivered' THEN datetime('now') ELSE deliveredAt END WHERE id=?`,
      status, status, req.params.id);
    await addMilestone(req.db, req.params.id, status, note);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/jobs/:id/costs', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const amount = amountOf(req.body.amount);
    if (amount === null) return res.status(400).json({ error: 'Invalid amount' });
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO JobCost (id,jobId,type,supplier,description,amount) VALUES (?,?,?,?,?,?)`,
      id, req.params.id, req.body.type || 'other', req.body.supplier || null, req.body.description || null, amount);
    res.json({ id });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/jobs/:id/costs/:costId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    await req.db.$executeRawUnsafe(`DELETE FROM JobCost WHERE id=? AND jobId=?`, req.params.costId, req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/jobs/:id/revenues', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const amount = amountOf(req.body.amount);
    if (amount === null) return res.status(400).json({ error: 'Invalid amount' });
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO JobRevenue (id,jobId,description,amount) VALUES (?,?,?,?)`,
      id, req.params.id, req.body.description || null, amount);
    res.json({ id });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/jobs/:id/revenues/:revId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    await req.db.$executeRawUnsafe(`DELETE FROM JobRevenue WHERE id=? AND jobId=?`, req.params.revId, req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/summary', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const rows = await req.db.$queryRawUnsafe(`SELECT j.id, j.status,
        (SELECT COALESCE(SUM(amount),0) FROM JobRevenue r WHERE r.jobId=j.id) AS revenue,
        (SELECT COALESCE(SUM(amount),0) FROM JobCost k WHERE k.jobId=j.id) AS cost
      FROM LogisticsJob j`);
    const jobs = rows.map(withTotals);
    const byStatus = Object.fromEntries(STATUSES.map(s => [s, 0]));
    jobs.forEach(j => { byStatus[j.status] = (byStatus[j.status] || 0) + 1; });
    const revenue = jobs.reduce((s, j) => s + j.revenue, 0);
    const cost = jobs.reduce((s, j) => s + j.cost, 0);
    res.json({
      totalJobs: jobs.length, byStatus, revenue: Math.round(revenue * 100) / 100,
      cost: Math.round(cost * 100) / 100, profit: Math.round((revenue - cost) * 100) / 100,
      marginPct: revenue > 0 ? Math.round(((revenue - cost) / revenue) * 10000) / 100 : null,
      flaggedJobs: jobs.filter(j => j.marginFlag).length, minMarginPct: MIN_MARGIN_PCT,
    });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
module.exports.ensureTables = ensureTables;
module.exports.nextCode = nextCode;
module.exports.addMilestone = addMilestone;
module.exports.withTotals = withTotals;
