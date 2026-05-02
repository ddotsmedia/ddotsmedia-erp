const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  const {search} = req.query;
  const db = req.db;
  const rows = search
    ? await db.$queryRawUnsafe(`SELECT * FROM Product WHERE active=1 AND (name LIKE ? OR code LIKE ? OR category LIKE ?) ORDER BY name`,`%${search}%`,`%${search}%`,`%${search}%`)
    : await db.$queryRawUnsafe(`SELECT * FROM Product WHERE active=1 ORDER BY name`);
  res.json(rows);
});
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Product`);
    const code = req.body.code || `PRD-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const {name,description,category,unit,costPrice,sellPrice,vatRate,stock,minStock} = req.body;
    await db.$executeRawUnsafe(`INSERT INTO Product (id,code,name,description,category,unit,costPrice,sellPrice,vatRate,stock,minStock) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      id,code,name,description||null,category||null,unit||'pcs',costPrice||0,sellPrice||0,vatRate||5,stock||0,minStock||0);
    const [row] = await db.$queryRawUnsafe(`SELECT * FROM Product WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
router.put('/:id', auth, async (req,res) => {
  try {
    const {name,description,category,unit,costPrice,sellPrice,vatRate,stock,minStock} = req.body;
    await req.db.$executeRawUnsafe(`UPDATE Product SET name=?,description=?,category=?,unit=?,costPrice=?,sellPrice=?,vatRate=?,stock=?,minStock=?,updatedAt=datetime('now') WHERE id=?`,
      name,description||null,category||null,unit||'pcs',costPrice||0,sellPrice||0,vatRate||5,stock||0,minStock||0,req.params.id);
    const [row] = await req.db.$queryRawUnsafe(`SELECT * FROM Product WHERE id=?`,req.params.id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;

// ── Product Edit ──────────────────────────────────────────────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, description, category, unit, costPrice, sellPrice, vatRate, stock, minStock } = req.body;
    await req.db.$executeRawUnsafe(
      `UPDATE Product SET name=?,description=?,category=?,unit=?,costPrice=?,sellPrice=?,vatRate=?,stock=?,minStock=?,updatedAt=datetime('now') WHERE id=?`,
      name, description||null, category||null, unit||'pcs',
      costPrice||0, sellPrice||0, vatRate||5, stock||0, minStock||0, req.params.id
    );
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Product Delete ────────────────────────────────────────────────────────────
router.delete('/:id', auth, async (req, res) => {
  try {
    await req.db.$executeRawUnsafe(`UPDATE Product SET active=0 WHERE id=?`, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Product Price History ──────────────────────────────────────────────────────
router.get('/:id/history', auth, async (req, res) => {
  try {
    await req.db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ProductPriceHistory (
      id TEXT PRIMARY KEY, productId TEXT, costPrice REAL, sellPrice REAL,
      changedBy TEXT, changedAt TEXT DEFAULT (datetime('now')), notes TEXT
    )`);
    const rows = await req.db.$queryRawUnsafe(`SELECT * FROM ProductPriceHistory WHERE productId=? ORDER BY changedAt DESC LIMIT 20`, req.params.id);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Categories list ───────────────────────────────────────────────────────────
router.get('/meta/categories', auth, async (req, res) => {
  const rows = await req.db.$queryRawUnsafe(`SELECT DISTINCT category FROM Product WHERE category IS NOT NULL ORDER BY category`);
  res.json(rows.map(r => r.category));
});

// ── Stock movement history ─────────────────────────────────────────────────────
router.get('/:id/movements', auth, async (req, res) => {
  try {
    await req.db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS StockMovement (
      id TEXT PRIMARY KEY, productId TEXT NOT NULL, type TEXT NOT NULL,
      qty REAL NOT NULL, balance REAL, reference TEXT, notes TEXT,
      createdAt TEXT DEFAULT (datetime('now'))
    )`);
    const rows = await req.db.$queryRawUnsafe(`SELECT * FROM StockMovement WHERE productId=? ORDER BY createdAt DESC LIMIT 50`, req.params.id);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});
