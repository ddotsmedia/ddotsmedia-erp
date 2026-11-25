const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS CreditNote (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, type TEXT DEFAULT 'credit',
    customerId TEXT, supplierId TEXT, invoiceId TEXT, billId TEXT,
    date TEXT DEFAULT (datetime('now')), amount REAL DEFAULT 0,
    vatAmount REAL DEFAULT 0, reason TEXT, status TEXT DEFAULT 'draft',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Currency (
    code TEXT PRIMARY KEY, name TEXT, symbol TEXT, rate REAL DEFAULT 1,
    updatedAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS PurchaseRequisition (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, requestedBy TEXT,
    department TEXT, priority TEXT DEFAULT 'normal',
    items TEXT DEFAULT '[]', status TEXT DEFAULT 'pending',
    approvedBy TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Credit / Debit Notes ──────────────────────────────────────────────────────
router.get('/credit-notes', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT n.*, c.name as customerName FROM CreditNote n LEFT JOIN Customer c ON n.customerId=c.id ORDER BY n.createdAt DESC`
  );
  res.json(rows);
});

router.post('/credit-notes', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM CreditNote`);
    const prefix = req.body.type === 'debit' ? 'DN' : 'CN';
    const number = `${prefix}-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const { type, customerId, supplierId, invoiceId, amount, vatAmount, reason } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO CreditNote (id,number,type,customerId,supplierId,invoiceId,amount,vatAmount,reason,status) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      id, number, type||'credit', customerId||null, supplierId||null, invoiceId||null,
      amount||0, vatAmount||0, reason||null, 'issued'
    );
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Multi-currency ────────────────────────────────────────────────────────────
router.get('/currencies', auth, async (req, res) => {
  await ensureTables(req.db);
  let rows = await req.db.$queryRawUnsafe(`SELECT * FROM Currency ORDER BY code`);
  if (!rows.length) {
    // Seed default currencies
    const defaults = [
      { code:'AED', name:'UAE Dirham',      symbol:'د.إ', rate:1    },
      { code:'USD', name:'US Dollar',        symbol:'$',   rate:0.272},
      { code:'EUR', name:'Euro',             symbol:'€',   rate:0.251},
      { code:'GBP', name:'British Pound',    symbol:'£',   rate:0.214},
      { code:'SAR', name:'Saudi Riyal',      symbol:'﷼',   rate:1.02 },
      { code:'INR', name:'Indian Rupee',     symbol:'₹',   rate:22.7 },
      { code:'PKR', name:'Pakistani Rupee',  symbol:'₨',   rate:76.1 },
      { code:'KWD', name:'Kuwaiti Dinar',    symbol:'KD',  rate:0.084},
    ];
    for (const c of defaults) {
      await req.db.$executeRawUnsafe(`INSERT OR IGNORE INTO Currency (code,name,symbol,rate) VALUES (?,?,?,?)`, c.code, c.name, c.symbol, c.rate);
    }
    rows = await req.db.$queryRawUnsafe(`SELECT * FROM Currency ORDER BY code`);
  }
  res.json(rows);
});

router.put('/currencies/:code', auth, async (req, res) => {
  await ensureTables(req.db);
  await req.db.$executeRawUnsafe(`UPDATE Currency SET rate=?,updatedAt=datetime('now') WHERE code=?`, req.body.rate, req.params.code);
  res.json({ ok: true });
});

router.post('/currencies/convert', auth, async (req, res) => {
  await ensureTables(req.db);
  const { amount, from, to } = req.body;
  const [fromCur] = await req.db.$queryRawUnsafe(`SELECT rate FROM Currency WHERE code=?`, from);
  const [toCur]   = await req.db.$queryRawUnsafe(`SELECT rate FROM Currency WHERE code=?`, to);
  if (!fromCur || !toCur) return res.status(400).json({ error: 'Currency not found' });
  const aed = amount / fromCur.rate;
  const result = aed * toCur.rate;
  res.json({ from, to, amount, result: Math.round(result * 100) / 100, rate: toCur.rate / fromCur.rate });
});

// ── Purchase Requisitions ─────────────────────────────────────────────────────
router.get('/requisitions', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM PurchaseRequisition ORDER BY createdAt DESC`));
});

router.post('/requisitions', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM PurchaseRequisition`);
    const number = `PR-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const { department, priority, items, notes } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO PurchaseRequisition (id,number,requestedBy,department,priority,items,notes) VALUES (?,?,?,?,?,?,?)`,
      id, number, req.user.name, department||null, priority||'normal', JSON.stringify(items||[]), notes||null
    );
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/requisitions/:id', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE PurchaseRequisition SET status=?,approvedBy=? WHERE id=?`,
    req.body.status, req.user.name, req.params.id);
  res.json({ ok: true });
});

// Convert PR to LPO
router.patch('/requisitions/:id/approve', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE PurchaseRequisition SET status='approved',approvedBy=? WHERE id=?`,
    req.user.name, req.params.id);
  res.json({ ok: true });
});

router.patch('/requisitions/:id/reject', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE PurchaseRequisition SET status='rejected' WHERE id=?`, req.params.id);
  res.json({ ok: true });
});

router.post(['/requisitions/:id/convert', '/requisitions/:id/convert-lpo'], auth, async (req, res) => {
  try {
    const db = req.db;
    const [pr] = await db.$queryRawUnsafe(`SELECT * FROM PurchaseRequisition WHERE id=?`, req.params.id);
    if (!pr) return res.status(404).json({ error: 'Not found' });
    const items = JSON.parse(pr.items||'[]');
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM LPO`);
    const number = `LPO-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const total = items.reduce((s,i)=>s+(i.qty||0)*(i.estimatedPrice||0),0);
    await db.$executeRawUnsafe(`INSERT INTO LPO (id,number,supplier,items,subtotal,total,status,notes) VALUES (?,?,?,?,?,?,?,?)`,
      id, number, req.body.supplier||'TBD', JSON.stringify(items), total, total, 'draft', `From PR: ${pr.number}`);
    await db.$executeRawUnsafe(`UPDATE PurchaseRequisition SET status='converted' WHERE id=?`, pr.id);
    res.json({ lpoId: id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Supplier Price Comparison ─────────────────────────────────────────────────
router.get('/price-comparison', auth, async (req, res) => {
  try {
    const db = req.db;
    // Get average prices paid per product per supplier from bills
    const data = await db.$queryRawUnsafe(`
      SELECT p.name as product, p.code, s.name as supplier, p.costPrice as currentCost,
             p.sellPrice, AVG(bi.unitPrice) as avgPaid, COUNT(bi.id) as orders
      FROM Product p
      LEFT JOIN BillItem bi ON bi.productId=p.id
      LEFT JOIN Bill b ON bi.billId=b.id
      LEFT JOIN Supplier s ON b.supplierId=s.id
      WHERE p.active=1
      GROUP BY p.id, s.id
      ORDER BY p.name, avgPaid ASC
    `);
    res.json(data);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
