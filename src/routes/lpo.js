const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');
router.get('/', auth, async (req,res) => { res.json(await req.db.$queryRawUnsafe(`SELECT * FROM LPO ORDER BY createdAt DESC`)); });
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM LPO`);
    const number = `LPO-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const {supplier,deliveryDate,items,subtotal,vatAmount,total,notes} = req.body;
    await db.$executeRawUnsafe(`INSERT INTO LPO (id,number,supplier,deliveryDate,items,subtotal,vatAmount,total,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
      id,number,supplier,deliveryDate||null,JSON.stringify(items||[]),subtotal||0,vatAmount||0,total||0,notes||null);
    res.json({id,number});
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;

// ── LPO Edit ──────────────────────────────────────────────────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    const { supplier, deliveryDate, items, subtotal, vatAmount, total, status, notes } = req.body;
    await req.db.$executeRawUnsafe(
      `UPDATE LPO SET supplier=?,deliveryDate=?,items=?,subtotal=?,vatAmount=?,total=?,status=?,notes=?,updatedAt=datetime('now') WHERE id=?`,
      supplier||null, deliveryDate||null, JSON.stringify(items||[]),
      subtotal||0, vatAmount||0, total||0, status||'draft', notes||null, req.params.id
    );
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── LPO Approve ───────────────────────────────────────────────────────────────
router.patch('/:id/approve', auth, async (req, res) => {
  try {
    await req.db.$executeRawUnsafe(`UPDATE LPO SET status='approved',updatedAt=datetime('now') WHERE id=?`, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── LPO to GRN (receive goods) ────────────────────────────────────────────────
router.post('/:id/receive', auth, async (req, res) => {
  try {
    const { v4: uuid } = require('uuid');
    const [lpo] = await req.db.$queryRawUnsafe(`SELECT * FROM LPO WHERE id=?`, req.params.id);
    if (!lpo) return res.status(404).json({ error: 'LPO not found' });
    const items = JSON.parse(lpo.items || '[]');
    // Update stock for each item
    for (const item of items) {
      if (item.productId) {
        await req.db.$executeRawUnsafe(`UPDATE Product SET stock=stock+? WHERE id=?`, item.qty||0, item.productId);
        await req.db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS StockMovement (id TEXT PRIMARY KEY, productId TEXT NOT NULL, type TEXT NOT NULL, qty REAL NOT NULL, balance REAL, reference TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now')))`);
        const [prod] = await req.db.$queryRawUnsafe(`SELECT stock FROM Product WHERE id=?`, item.productId);
        await req.db.$executeRawUnsafe(`INSERT INTO StockMovement (id,productId,type,qty,balance,reference,notes) VALUES (?,?,?,?,?,?,?)`,
          uuid(), item.productId, 'grn', item.qty||0, prod?.stock||0, lpo.number, `Received from LPO ${lpo.number}`);
      }
    }
    await req.db.$executeRawUnsafe(`UPDATE LPO SET status='received',updatedAt=datetime('now') WHERE id=?`, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});
