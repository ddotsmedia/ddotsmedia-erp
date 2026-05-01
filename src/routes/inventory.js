const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Warehouse (
    id TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL, location TEXT, manager TEXT, active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS StockMovement (
    id TEXT PRIMARY KEY, productId TEXT NOT NULL, warehouseId TEXT, type TEXT NOT NULL,
    qty REAL NOT NULL, balanceBefore REAL DEFAULT 0, balanceAfter REAL DEFAULT 0,
    reference TEXT, notes TEXT, createdBy TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS GRN (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, supplierId TEXT, warehouseId TEXT,
    date TEXT DEFAULT (datetime('now')), status TEXT DEFAULT 'draft',
    items TEXT DEFAULT '[]', notes TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS StockAdjustment (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, reason TEXT NOT NULL,
    date TEXT DEFAULT (datetime('now')), items TEXT DEFAULT '[]',
    approvedBy TEXT, status TEXT DEFAULT 'draft', createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Warehouses ────────────────────────────────────────────────────────────────
router.get('/warehouses', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Warehouse WHERE active=1 ORDER BY name`));
});
router.post('/warehouses', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO Warehouse (id,name,location,manager) VALUES (?,?,?,?)`,
      id, req.body.name, req.body.location||null, req.body.manager||null);
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Stock Movements ───────────────────────────────────────────────────────────
router.get('/movements', auth, async (req, res) => {
  await ensureTables(req.db);
  const { productId, from, to } = req.query;
  let q = `SELECT m.*, p.name as productName, p.code as productCode FROM StockMovement m LEFT JOIN Product p ON m.productId=p.id WHERE 1=1`;
  const args = [];
  if (productId) { q += ` AND m.productId=?`; args.push(productId); }
  if (from) { q += ` AND m.createdAt>=?`; args.push(from); }
  if (to)   { q += ` AND m.createdAt<=?`; args.push(to); }
  q += ` ORDER BY m.createdAt DESC LIMIT 300`;
  res.json(await req.db.$queryRawUnsafe(q, ...args));
});

router.post('/movements', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { productId, type, qty, reference, notes, warehouseId } = req.body;
    const [prod] = await req.db.$queryRawUnsafe(`SELECT stock FROM Product WHERE id=?`, productId);
    const before = prod?.stock || 0;
    const after = type === 'in' ? before + qty : before - qty;
    if (after < 0) return res.status(400).json({ error: 'Insufficient stock' });
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO StockMovement (id,productId,warehouseId,type,qty,balanceBefore,balanceAfter,reference,notes,createdBy) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      id, productId, warehouseId||null, type, qty, before, after, reference||null, notes||null, req.user.name
    );
    await req.db.$executeRawUnsafe(`UPDATE Product SET stock=? WHERE id=?`, after, productId);
    res.json({ id, balanceBefore: before, balanceAfter: after });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── GRN (Goods Received Note) ─────────────────────────────────────────────────
router.get('/grn', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(`SELECT g.*, s.name as supplierName FROM GRN g LEFT JOIN Supplier s ON g.supplierId=s.id ORDER BY g.createdAt DESC`);
  res.json(rows);
});
router.post('/grn', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM GRN`);
    const number = `GRN-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO GRN (id,number,supplierId,warehouseId,items,notes) VALUES (?,?,?,?,?,?)`,
      id, number, req.body.supplierId||null, req.body.warehouseId||null, JSON.stringify(req.body.items||[]), req.body.notes||null);
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});
router.patch('/grn/:id/receive', auth, async (req, res) => {
  try {
    const [grn] = await req.db.$queryRawUnsafe(`SELECT * FROM GRN WHERE id=?`, req.params.id);
    if (!grn) return res.status(404).json({ error: 'Not found' });
    const items = JSON.parse(grn.items || '[]');
    for (const item of items) {
      if (item.productId && item.qty > 0) {
        const [prod] = await req.db.$queryRawUnsafe(`SELECT stock FROM Product WHERE id=?`, item.productId);
        const newStock = (prod?.stock||0) + item.qty;
        await req.db.$executeRawUnsafe(`UPDATE Product SET stock=? WHERE id=?`, newStock, item.productId);
        await req.db.$executeRawUnsafe(
          `INSERT INTO StockMovement (id,productId,type,qty,balanceBefore,balanceAfter,reference,createdBy) VALUES (?,?,?,?,?,?,?,?)`,
          uuid(), item.productId, 'in', item.qty, prod?.stock||0, newStock, grn.number, req.user.name
        );
      }
    }
    await req.db.$executeRawUnsafe(`UPDATE GRN SET status='received' WHERE id=?`, grn.id);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Stock Adjustment ──────────────────────────────────────────────────────────
router.get('/adjustments', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM StockAdjustment ORDER BY createdAt DESC`));
});
router.post('/adjustments', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM StockAdjustment`);
    const number = `ADJ-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO StockAdjustment (id,number,reason,items) VALUES (?,?,?,?)`,
      id, number, req.body.reason, JSON.stringify(req.body.items||[]));
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});
router.patch('/adjustments/:id/apply', auth, async (req, res) => {
  try {
    const [adj] = await req.db.$queryRawUnsafe(`SELECT * FROM StockAdjustment WHERE id=?`, req.params.id);
    const items = JSON.parse(adj.items || '[]');
    for (const item of items) {
      if (item.productId) {
        await req.db.$executeRawUnsafe(`UPDATE Product SET stock=? WHERE id=?`, item.newQty||0, item.productId);
        await req.db.$executeRawUnsafe(
          `INSERT INTO StockMovement (id,productId,type,qty,balanceBefore,balanceAfter,reference,notes,createdBy) VALUES (?,?,?,?,?,?,?,?,?)`,
          uuid(), item.productId, 'adjustment', Math.abs((item.newQty||0)-(item.currentQty||0)),
          item.currentQty||0, item.newQty||0, adj.number, adj.reason, req.user.name
        );
      }
    }
    await req.db.$executeRawUnsafe(`UPDATE StockAdjustment SET status='applied',approvedBy=? WHERE id=?`, req.user.name, adj.id);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Inventory Summary ─────────────────────────────────────────────────────────
router.get('/summary', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [totals] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as total, SUM(stock*costPrice) as costValue, SUM(stock*sellPrice) as sellValue, SUM(CASE WHEN stock<=minStock THEN 1 ELSE 0 END) as lowStock, SUM(CASE WHEN stock=0 THEN 1 ELSE 0 END) as outOfStock FROM Product WHERE active=1`);
    const categories = await req.db.$queryRawUnsafe(`SELECT category, COUNT(*) as count, SUM(stock*costPrice) as value FROM Product WHERE active=1 GROUP BY category ORDER BY value DESC`);
    const lowStockItems = await req.db.$queryRawUnsafe(`SELECT * FROM Product WHERE active=1 AND stock<=minStock ORDER BY stock ASC LIMIT 10`);
    const recentMovements = await req.db.$queryRawUnsafe(`SELECT m.*, p.name as productName FROM StockMovement m LEFT JOIN Product p ON m.productId=p.id ORDER BY m.createdAt DESC LIMIT 10`);
    res.json({ totals, categories, lowStockItems, recentMovements });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Demand Forecast (simple moving average) ───────────────────────────────────
router.get('/forecast/:productId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const movements = await req.db.$queryRawUnsafe(
      `SELECT strftime('%Y-%m', createdAt) as month, SUM(qty) as qty FROM StockMovement WHERE productId=? AND type='out' GROUP BY month ORDER BY month DESC LIMIT 6`,
      req.params.productId
    );
    const avg = movements.length > 0 ? movements.reduce((s,m)=>s+m.qty,0)/movements.length : 0;
    const [prod] = await req.db.$queryRawUnsafe(`SELECT * FROM Product WHERE id=?`, req.params.productId);
    res.json({ productId: req.params.productId, product: prod, monthlyAvg: avg, suggestedReorder: Math.ceil(avg * 1.5), history: movements });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
