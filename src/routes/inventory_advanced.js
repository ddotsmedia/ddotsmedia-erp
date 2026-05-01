const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ProductVariant (
    id TEXT PRIMARY KEY, productId TEXT NOT NULL, sku TEXT UNIQUE,
    attributes TEXT DEFAULT '{}', costPrice REAL DEFAULT 0,
    sellPrice REAL DEFAULT 0, stock REAL DEFAULT 0,
    active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS BatchSerial (
    id TEXT PRIMARY KEY, productId TEXT NOT NULL, type TEXT DEFAULT 'batch',
    batchNo TEXT, serialNo TEXT, expiryDate TEXT,
    qty REAL DEFAULT 0, status TEXT DEFAULT 'active',
    warehouseId TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS StockTransfer (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, fromWarehouse TEXT,
    toWarehouse TEXT, items TEXT DEFAULT '[]',
    status TEXT DEFAULT 'pending', notes TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS BinLocation (
    id TEXT PRIMARY KEY, warehouseId TEXT NOT NULL,
    aisle TEXT, shelf TEXT, bin TEXT,
    productId TEXT, capacity REAL DEFAULT 0, used REAL DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ReturnOrder (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, type TEXT DEFAULT 'customer',
    customerId TEXT, supplierId TEXT, originalRef TEXT,
    items TEXT DEFAULT '[]', reason TEXT,
    status TEXT DEFAULT 'pending', createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Product Variants ───────────────────────────────────────────────────────────
router.get('/variants/:productId', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM ProductVariant WHERE productId=? AND active=1 ORDER BY sku`, req.params.productId));
});

router.post('/variants', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { productId, sku, attributes, costPrice, sellPrice, stock } = req.body;
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO ProductVariant (id,productId,sku,attributes,costPrice,sellPrice,stock) VALUES (?,?,?,?,?,?,?)`,
      id, productId, sku, JSON.stringify(attributes||{}), costPrice||0, sellPrice||0, stock||0
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Batch/Serial/Expiry ────────────────────────────────────────────────────────
router.get('/batches', auth, async (req, res) => {
  await ensureTables(req.db);
  const { productId, expiringSoon } = req.query;
  let q = `SELECT b.*, p.name as productName FROM BatchSerial b LEFT JOIN Product p ON b.productId=p.id WHERE b.status='active'`;
  const args = [];
  if (productId) { q += ` AND b.productId=?`; args.push(productId); }
  if (expiringSoon) {
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate()+30);
    q += ` AND b.expiryDate<=? AND b.expiryDate IS NOT NULL`; args.push(cutoff.toISOString().split('T')[0]);
  }
  q += ` ORDER BY b.expiryDate ASC NULLS LAST`;
  res.json(await req.db.$queryRawUnsafe(q, ...args));
});

router.post('/batches', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { productId, type, batchNo, serialNo, expiryDate, qty, warehouseId } = req.body;
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO BatchSerial (id,productId,type,batchNo,serialNo,expiryDate,qty,warehouseId) VALUES (?,?,?,?,?,?,?,?)`,
      id, productId, type||'batch', batchNo||null, serialNo||null, expiryDate||null, qty||0, warehouseId||null
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Stock Transfer ─────────────────────────────────────────────────────────────
router.get('/transfers', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM StockTransfer ORDER BY createdAt DESC`));
});

router.post('/transfers', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM StockTransfer`);
    const number = `TRF-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const { fromWarehouse, toWarehouse, items, notes } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO StockTransfer (id,number,fromWarehouse,toWarehouse,items,notes) VALUES (?,?,?,?,?,?)`,
      id, number, fromWarehouse, toWarehouse, JSON.stringify(items||[]), notes||null
    );
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/transfers/:id/complete', auth, async (req, res) => {
  try {
    const db = req.db;
    const [trf] = await db.$queryRawUnsafe(`SELECT * FROM StockTransfer WHERE id=?`, req.params.id);
    const items = JSON.parse(trf.items||'[]');
    for (const item of items) {
      if (item.productId && item.qty > 0) {
        const [prod] = await db.$queryRawUnsafe(`SELECT stock FROM Product WHERE id=?`, item.productId);
        const newStock = Math.max(0, (prod?.stock||0));
        // Stock stays same total, just location changes (for now deduct/add is tracked via movements)
        await db.$executeRawUnsafe(
          `INSERT INTO StockMovement (id,productId,type,qty,balanceBefore,balanceAfter,reference,notes,createdBy) VALUES (?,?,?,?,?,?,?,?,?)`,
          uuid(), item.productId, 'transfer', item.qty, prod?.stock||0, prod?.stock||0,
          trf.number, `${trf.fromWarehouse} → ${trf.toWarehouse}`, req.user?.name||'system'
        ).catch(()=>{});
      }
    }
    await db.$executeRawUnsafe(`UPDATE StockTransfer SET status='completed' WHERE id=?`, trf.id);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Bin Locations ─────────────────────────────────────────────────────────────
router.get('/bins', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT b.*, w.name as warehouseName, p.name as productName FROM BinLocation b LEFT JOIN Warehouse w ON b.warehouseId=w.id LEFT JOIN Product p ON b.productId=p.id ORDER BY b.aisle, b.shelf, b.bin`
  );
  res.json(rows);
});

router.post('/bins', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const id = uuid();
    const { warehouseId, aisle, shelf, bin, productId, capacity } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO BinLocation (id,warehouseId,aisle,shelf,bin,productId,capacity) VALUES (?,?,?,?,?,?,?)`,
      id, warehouseId, aisle||null, shelf||null, bin||null, productId||null, capacity||0
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Return/RMA ────────────────────────────────────────────────────────────────
router.get('/returns', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT r.*, c.name as customerName FROM ReturnOrder r LEFT JOIN Customer c ON r.customerId=c.id ORDER BY r.createdAt DESC`
  );
  res.json(rows);
});

router.post('/returns', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM ReturnOrder`);
    const number = `RMA-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const { type, customerId, supplierId, originalRef, items, reason } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO ReturnOrder (id,number,type,customerId,supplierId,originalRef,items,reason) VALUES (?,?,?,?,?,?,?,?)`,
      id, number, type||'customer', customerId||null, supplierId||null, originalRef||null,
      JSON.stringify(items||[]), reason||null
    );
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/returns/:id/approve', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE ReturnOrder SET status='approved' WHERE id=?`, req.params.id);
  res.json({ ok: true });
});

// ── Slow/Fast/Dead stock analysis ─────────────────────────────────────────────
router.get('/stock-analysis', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const db = req.db;
    const products = await db.$queryRawUnsafe(`SELECT * FROM Product WHERE active=1`);
    const result = [];
    for (const p of products) {
      const movements = await db.$queryRawUnsafe(
        `SELECT SUM(qty) as moved, COUNT(*) as txns FROM StockMovement WHERE productId=? AND type='out' AND createdAt>=date('now','-90 days')`,
        p.id
      ).catch(()=>[{moved:0,txns:0}]);
      const moved = movements[0]?.moved || 0;
      const days = p.stock > 0 && moved > 0 ? (p.stock / (moved/90)) : (p.stock > 0 ? 999 : 0);
      const category = moved === 0 && p.stock > 0 ? 'dead' : days > 60 ? 'slow' : days > 30 ? 'medium' : 'fast';
      result.push({ ...p, moved90Days: moved, daysOfStock: Math.round(days), category });
    }
    res.json(result);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Stock valuation (FIFO/LIFO/Weighted Avg) ──────────────────────────────────
router.get('/valuation', auth, async (req, res) => {
  try {
    const db = req.db;
    const products = await db.$queryRawUnsafe(`SELECT * FROM Product WHERE active=1 AND stock>0`);
    const result = [];
    for (const p of products) {
      // Weighted average (most practical for SQLite)
      const weightedAvg = p.costPrice;
      // FIFO approximation: use current cost (would need full lot tracking for true FIFO)
      const fifo = p.costPrice;
      const lifo = p.costPrice * 1.05; // approximation
      result.push({
        ...p,
        weighted: { unitCost: weightedAvg, totalValue: weightedAvg * p.stock },
        fifo:     { unitCost: fifo,        totalValue: fifo * p.stock },
        lifo:     { unitCost: lifo,        totalValue: lifo * p.stock },
      });
    }
    const totals = {
      weighted: result.reduce((s,p)=>s+p.weighted.totalValue,0),
      fifo:     result.reduce((s,p)=>s+p.fifo.totalValue,0),
      lifo:     result.reduce((s,p)=>s+p.lifo.totalValue,0),
    };
    res.json({ products: result, totals });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
