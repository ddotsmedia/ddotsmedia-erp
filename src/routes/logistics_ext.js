const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');
const { ensureTables: ensureJobTables, nextCode, addMilestone } = require('./logistics');

// Phase 2 of logistics: tariff rate cards with approval, product CBM/UoM specs,
// cargo lines, delivery customer mapping, customer movement requests and ePOD.

const PRICING = ['per_kg', 'per_cbm', 'per_piece', 'flat'];
const MOVE_TYPES = ['inbound', 'outbound', 'transfer', 'return'];
const MAX_SIGNATURE = 300 * 1024; // chars of data URL
const MAX_PHOTO = 1500 * 1024;

async function ensureTables(db) {
  await ensureJobTables(db);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS RateCard (
    id TEXT PRIMARY KEY, code TEXT UNIQUE, customerId TEXT, mode TEXT DEFAULT 'any',
    origin TEXT, destination TEXT, pricingMethod TEXT DEFAULT 'per_kg', rate REAL DEFAULT 0,
    minCharge REAL DEFAULT 0, currency TEXT DEFAULT 'AED', validFrom TEXT, validTo TEXT,
    status TEXT DEFAULT 'pending_approval', createdBy TEXT, approvedBy TEXT,
    createdAt TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ProductLogistics (
    productId TEXT PRIMARY KEY, baseUom TEXT DEFAULT 'unit', cbmPerUnit REAL DEFAULT 0, unitWeightKg REAL DEFAULT 0)`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS JobCargo (
    id TEXT PRIMARY KEY, jobId TEXT, productId TEXT, description TEXT, qty REAL DEFAULT 0,
    uom TEXT, factor REAL DEFAULT 1, baseQty REAL DEFAULT 0, cbm REAL DEFAULT 0, weightKg REAL DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS DeliveryCustomer (
    id TEXT PRIMARY KEY, customerId TEXT, name TEXT NOT NULL, address TEXT, contact TEXT,
    phone TEXT, trn TEXT, createdAt TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS MovementRequest (
    id TEXT PRIMARY KEY, code TEXT UNIQUE, customerId TEXT, deliveryCustomerId TEXT,
    type TEXT DEFAULT 'outbound', status TEXT DEFAULT 'submitted', requestedBy TEXT,
    expectedDate TEXT, origin TEXT, destination TEXT, details TEXT, reviewNote TEXT,
    jobId TEXT, createdAt TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS JobPOD (
    id TEXT PRIMARY KEY, jobId TEXT, recipientName TEXT, signatureData TEXT, photoData TEXT,
    latitude REAL, longitude REAL, receivedAt TEXT, capturedBy TEXT, createdAt TEXT DEFAULT (datetime('now')))`);
}

const num = v => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : null; };
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const userId = req => String(req.user?.id || req.user?.email || req.user?.name || 'unknown');
const userName = req => String(req.user?.name || req.user?.email || 'unknown');
const today = () => new Date().toISOString().slice(0, 10);

// ---------- Rate cards ----------
function chargeFor(rc, job) {
  const basis = { per_kg: job.weightKg, per_cbm: job.cbm, per_piece: job.pieces, flat: 1 }[rc.pricingMethod] || 0;
  return r2(Math.max(r2(rc.rate * basis), Number(rc.minCharge) || 0));
}

router.get('/rates', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    res.json(await req.db.$queryRawUnsafe(`SELECT r.*, c.name AS customerName FROM RateCard r
      LEFT JOIN Customer c ON c.id=r.customerId ORDER BY r.createdAt DESC`));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/rates', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const b = req.body;
    const mode = b.mode || 'any';
    const pricing = b.pricingMethod || 'per_kg';
    if (!PRICING.includes(pricing)) return res.status(400).json({ error: 'Invalid pricing method' });
    const rate = num(b.rate), minCharge = num(b.minCharge ?? 0);
    if (rate === null || minCharge === null) return res.status(400).json({ error: 'Invalid rate or minimum charge' });
    if (b.validFrom && b.validTo && b.validTo < b.validFrom) return res.status(400).json({ error: 'validTo is before validFrom' });
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) AS n FROM RateCard`);
    const code = `RC-${new Date().getFullYear()}-${String((cnt.n || 0) + 1).padStart(4, '0')}`;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO RateCard (id,code,customerId,mode,origin,destination,pricingMethod,rate,minCharge,validFrom,validTo,status,createdBy)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`, id, code, b.customerId || null, mode, b.origin || null, b.destination || null,
      pricing, rate, minCharge, b.validFrom || today(), b.validTo || null, 'pending_approval', userId(req));
    res.json({ id, code });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Maker-checker: the approver must differ from the person who created the rate.
router.patch('/rates/:id/review', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { action } = req.body;
    if (!['approve', 'reject'].includes(action)) return res.status(400).json({ error: 'Action must be approve or reject' });
    const [rc] = await req.db.$queryRawUnsafe(`SELECT * FROM RateCard WHERE id=?`, req.params.id);
    if (!rc) return res.status(404).json({ error: 'Rate card not found' });
    if (rc.status !== 'pending_approval') return res.status(400).json({ error: `Rate card is already ${rc.status}` });
    if (rc.createdBy === userId(req)) return res.status(403).json({ error: 'You cannot approve a rate card you created' });
    const status = action === 'approve' ? 'approved' : 'rejected';
    await req.db.$executeRawUnsafe(`UPDATE RateCard SET status=?, approvedBy=? WHERE id=?`, status, userName(req), req.params.id);
    res.json({ ok: true, status });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Finds the approved, valid rate for a lane. Customer-specific rates win over generic ones.
router.post('/rates/lookup', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const b = req.body;
    const rows = await req.db.$queryRawUnsafe(`SELECT * FROM RateCard
      WHERE status='approved' AND (mode=? OR mode='any')
        AND lower(coalesce(origin,''))=lower(?) AND lower(coalesce(destination,''))=lower(?)
        AND (customerId IS NULL OR customerId=?)
        AND (validFrom IS NULL OR validFrom<=?) AND (validTo IS NULL OR validTo>=?)
      ORDER BY (customerId IS NULL) ASC, createdAt DESC LIMIT 1`,
      b.mode || 'road', b.origin || '', b.destination || '', b.customerId || '', today(), today());
    if (!rows.length) return res.json({ found: false });
    const rc = rows[0];
    const charge = chargeFor(rc, { weightKg: num(b.weightKg) || 0, cbm: num(b.cbm) || 0, pieces: num(b.pieces) || 0 });
    res.json({ found: true, rateCode: rc.code, pricingMethod: rc.pricingMethod, rate: rc.rate, minCharge: rc.minCharge, charge, currency: rc.currency });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ---------- Product CBM / UoM specs ----------
router.get('/product-specs', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    res.json(await req.db.$queryRawUnsafe(`SELECT p.id AS productId, p.name, COALESCE(s.baseUom,p.unit,'unit') AS baseUom,
      COALESCE(s.cbmPerUnit,0) AS cbmPerUnit, COALESCE(s.unitWeightKg,0) AS unitWeightKg
      FROM Product p LEFT JOIN ProductLogistics s ON s.productId=p.id ORDER BY p.name`));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.put('/product-specs/:productId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const cbm = num(req.body.cbmPerUnit), kg = num(req.body.unitWeightKg);
    if (cbm === null || kg === null) return res.status(400).json({ error: 'Invalid CBM or weight' });
    await req.db.$executeRawUnsafe(`INSERT INTO ProductLogistics (productId,baseUom,cbmPerUnit,unitWeightKg) VALUES (?,?,?,?)
      ON CONFLICT(productId) DO UPDATE SET baseUom=excluded.baseUom, cbmPerUnit=excluded.cbmPerUnit, unitWeightKg=excluded.unitWeightKg`,
      req.params.productId, req.body.baseUom || 'unit', cbm, kg);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ---------- Cargo lines (CBM and weight roll up to the job) ----------
async function recalcJob(db, jobId) {
  const [t] = await db.$queryRawUnsafe(`SELECT COALESCE(SUM(cbm),0) AS cbm, COALESCE(SUM(weightKg),0) AS kg,
    COALESCE(SUM(baseQty),0) AS pieces FROM JobCargo WHERE jobId=?`, jobId);
  await db.$executeRawUnsafe(`UPDATE LogisticsJob SET cbm=?, weightKg=?, pieces=? WHERE id=?`, r2(t.cbm), r2(t.kg), r2(t.pieces), jobId);
}

router.get('/jobs/:id/cargo', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    res.json(await req.db.$queryRawUnsafe(`SELECT * FROM JobCargo WHERE jobId=? ORDER BY createdAt`, req.params.id));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/jobs/:id/cargo', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const b = req.body;
    const qty = num(b.qty), factor = num(b.factor ?? 1);
    if (qty === null || !factor) return res.status(400).json({ error: 'Invalid quantity or conversion factor' });
    const [job] = await req.db.$queryRawUnsafe(`SELECT id FROM LogisticsJob WHERE id=?`, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    let cbmPer = num(b.cbmPerUnit) ?? 0, kgPer = num(b.unitWeightKg) ?? 0;
    if (b.productId) {
      const [s] = await req.db.$queryRawUnsafe(`SELECT * FROM ProductLogistics WHERE productId=?`, b.productId);
      if (s) { cbmPer = s.cbmPerUnit; kgPer = s.unitWeightKg; }
    }
    // qty is in the stated UoM; factor converts it to the base UoM (e.g. 1 carton = 12 units → factor 12)
    const baseQty = qty * factor;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO JobCargo (id,jobId,productId,description,qty,uom,factor,baseQty,cbm,weightKg) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      id, req.params.id, b.productId || null, b.description || null, qty, b.uom || 'unit', factor, baseQty,
      r2(baseQty * cbmPer), r2(baseQty * kgPer));
    await recalcJob(req.db, req.params.id);
    res.json({ id });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/jobs/:id/cargo/:cargoId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    await req.db.$executeRawUnsafe(`DELETE FROM JobCargo WHERE id=? AND jobId=?`, req.params.cargoId, req.params.id);
    await recalcJob(req.db, req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ---------- Delivery customers (mapped under a contractual customer) ----------
router.get('/delivery-customers', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const where = req.query.customerId ? `WHERE customerId=?` : '';
    res.json(await req.db.$queryRawUnsafe(`SELECT * FROM DeliveryCustomer ${where} ORDER BY name`, ...(where ? [req.query.customerId] : [])));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/delivery-customers', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const b = req.body;
    if (!b.customerId || !b.name) return res.status(400).json({ error: 'Contract customer and name are required' });
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO DeliveryCustomer (id,customerId,name,address,contact,phone,trn) VALUES (?,?,?,?,?,?,?)`,
      id, b.customerId, b.name, b.address || null, b.contact || null, b.phone || null, b.trn || null);
    res.json({ id });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ---------- Customer movement requests (portal intake; ABH team approves) ----------
router.get('/movements', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    res.json(await req.db.$queryRawUnsafe(`SELECT m.*, c.name AS customerName, d.name AS deliveryCustomerName
      FROM MovementRequest m LEFT JOIN Customer c ON c.id=m.customerId
      LEFT JOIN DeliveryCustomer d ON d.id=m.deliveryCustomerId ORDER BY m.createdAt DESC`));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/movements', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const b = req.body;
    const type = b.type || 'outbound';
    if (!MOVE_TYPES.includes(type)) return res.status(400).json({ error: 'Invalid movement type' });
    if (!b.customerId) return res.status(400).json({ error: 'Customer is required' });
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) AS n FROM MovementRequest`);
    const code = `MR-${new Date().getFullYear()}-${String((cnt.n || 0) + 1).padStart(4, '0')}`;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO MovementRequest (id,code,customerId,deliveryCustomerId,type,status,requestedBy,expectedDate,origin,destination,details)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`, id, code, b.customerId, b.deliveryCustomerId || null, type, 'submitted',
      userName(req), b.expectedDate || null, b.origin || null, b.destination || null, b.details || null);
    res.json({ id, code });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Portal requests cannot validate stock: the internal team reviews, approves or rejects.
router.patch('/movements/:id/review', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { action, note } = req.body;
    const next = { review: ['submitted', 'under_review'], approve: ['under_review', 'approved'], reject: ['under_review', 'rejected'] };
    if (!next[action]) return res.status(400).json({ error: 'Action must be review, approve or reject' });
    const [m] = await req.db.$queryRawUnsafe(`SELECT * FROM MovementRequest WHERE id=?`, req.params.id);
    if (!m) return res.status(404).json({ error: 'Request not found' });
    const allowedFrom = action === 'review' ? ['submitted'] : ['under_review'];
    if (!allowedFrom.includes(m.status)) return res.status(400).json({ error: `Cannot ${action} a request that is ${m.status}` });
    await req.db.$executeRawUnsafe(`UPDATE MovementRequest SET status=?, reviewNote=? WHERE id=?`, next[action][1], note || null, req.params.id);
    res.json({ ok: true, status: next[action][1] });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Approved request becomes a logistics job (linked, so it is not converted twice).
router.post('/movements/:id/convert', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [m] = await req.db.$queryRawUnsafe(`SELECT * FROM MovementRequest WHERE id=?`, req.params.id);
    if (!m) return res.status(404).json({ error: 'Request not found' });
    if (m.status !== 'approved' || m.jobId) return res.status(400).json({ error: 'Only approved, unconverted requests can become jobs' });
    const id = uuid();
    const code = await nextCode(req.db);
    await req.db.$executeRawUnsafe(`INSERT INTO LogisticsJob (id,code,customerId,deliveryCustomerId,mode,origin,destination,eta,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
      id, code, m.customerId, m.deliveryCustomerId, 'road', m.origin, m.destination, m.expectedDate, `From ${m.code} (${m.type})`);
    await addMilestone(req.db, id, 'booked', `Created from movement request ${m.code}`);
    await req.db.$executeRawUnsafe(`UPDATE MovementRequest SET jobId=?, status='processing' WHERE id=?`, id, req.params.id);
    res.json({ id, code });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ---------- ePOD (electronic proof of delivery) ----------
router.get('/jobs/:id/pod', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [pod] = await req.db.$queryRawUnsafe(`SELECT * FROM JobPOD WHERE jobId=? ORDER BY rowid DESC LIMIT 1`, req.params.id);
    res.json(pod || null);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/jobs/:id/pod', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const b = req.body;
    if (!b.recipientName) return res.status(400).json({ error: 'Recipient name is required' });
    if (b.signatureData && (typeof b.signatureData !== 'string' || b.signatureData.length > MAX_SIGNATURE || !b.signatureData.startsWith('data:image/')))
      return res.status(400).json({ error: 'Signature must be an image under 300 KB' });
    if (b.photoData && (typeof b.photoData !== 'string' || b.photoData.length > MAX_PHOTO || !b.photoData.startsWith('data:image/')))
      return res.status(400).json({ error: 'Photo must be an image under 1.5 MB' });
    const [job] = await req.db.$queryRawUnsafe(`SELECT id FROM LogisticsJob WHERE id=?`, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO JobPOD (id,jobId,recipientName,signatureData,photoData,latitude,longitude,receivedAt,capturedBy)
      VALUES (?,?,?,?,?,?,?,?,?)`, id, req.params.id, b.recipientName, b.signatureData || null, b.photoData || null,
      num(b.latitude), num(b.longitude), b.receivedAt || new Date().toISOString(), userName(req));
    await req.db.$executeRawUnsafe(`UPDATE LogisticsJob SET status='delivered', deliveredAt=datetime('now') WHERE id=?`, req.params.id);
    await addMilestone(req.db, req.params.id, 'delivered', `ePOD received by ${b.recipientName}`);
    res.json({ id });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
