const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Supplier WHERE active=1 ORDER BY name`));
});
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Supplier`);
    const code = `SUPP-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const {name,email,phone,address,city,trn} = req.body;
    await db.$executeRawUnsafe(`INSERT INTO Supplier (id,code,name,email,phone,address,city,trn) VALUES (?,?,?,?,?,?,?,?)`,
      id,code,name,email||null,phone||null,address||null,city||null,trn||null);
    const [row] = await db.$queryRawUnsafe(`SELECT * FROM Supplier WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;

// ── Supplier Edit ─────────────────────────────────────────────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, email, phone, address, city, country, trn, notes } = req.body;
    await req.db.$executeRawUnsafe(
      `UPDATE Supplier SET name=?,email=?,phone=?,address=?,city=?,country=?,trn=?,notes=?,updatedAt=datetime('now') WHERE id=?`,
      name, email||null, phone||null, address||null, city||null, country||'UAE', trn||null, notes||null, req.params.id
    );
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Supplier Delete ───────────────────────────────────────────────────────────
router.delete('/:id', auth, async (req, res) => {
  try {
    await req.db.$executeRawUnsafe(`UPDATE Supplier SET active=0 WHERE id=?`, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Supplier Performance ──────────────────────────────────────────────────────
router.get('/:id/performance', auth, async (req, res) => {
  try {
    const [supplier] = await req.db.$queryRawUnsafe(`SELECT * FROM Supplier WHERE id=?`, req.params.id);
    const bills = await req.db.$queryRawUnsafe(`SELECT * FROM Bill WHERE supplierId=? ORDER BY createdAt DESC`, req.params.id).catch(()=>[]);
    const lpos = await req.db.$queryRawUnsafe(`SELECT * FROM LPO WHERE supplier=? ORDER BY createdAt DESC`, supplier?.name||'').catch(()=>[]);
    const totalBilled = bills.reduce((s,b)=>s+(b.total||0),0);
    const totalPaid = bills.reduce((s,b)=>s+(b.paid||0),0);
    res.json({ supplier, bills: bills.slice(0,10), lpos: lpos.slice(0,10), totalBilled, totalPaid, outstanding: totalBilled-totalPaid });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Supplier Price Comparison ─────────────────────────────────────────────────
router.get('/compare/prices', auth, async (req, res) => {
  try {
    const suppliers = await req.db.$queryRawUnsafe(`SELECT * FROM Supplier WHERE active=1 ORDER BY name`);
    res.json(suppliers);
  } catch(e) { res.status(500).json({ error: e.message }); }
});
