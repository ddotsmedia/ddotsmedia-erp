const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Contract (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, title TEXT NOT NULL,
    customerId TEXT, supplierId TEXT, type TEXT DEFAULT 'customer',
    startDate TEXT, endDate TEXT, value REAL DEFAULT 0,
    status TEXT DEFAULT 'active', description TEXT,
    renewalAlert INTEGER DEFAULT 30,
    createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now'))
  )`);
}

router.get('/', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(`
    SELECT c.*, cu.name as customerName, s.name as supplierName,
    CAST(julianday(c.endDate) - julianday('now') AS INTEGER) as daysLeft
    FROM Contract c
    LEFT JOIN Customer cu ON c.customerId=cu.id
    LEFT JOIN Supplier s ON c.supplierId=s.id
    ORDER BY c.endDate ASC`);
  res.json(rows);
});

router.post('/', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Contract`);
    const number = `CTR-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const { title, customerId, supplierId, type, startDate, endDate, value, description, renewalAlert } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO Contract (id,number,title,customerId,supplierId,type,startDate,endDate,value,description,renewalAlert) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      id, number, title, customerId||null, supplierId||null, type||'customer',
      startDate||null, endDate||null, value||0, description||null, renewalAlert||30
    );
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const { title, startDate, endDate, value, status, description } = req.body;
    await req.db.$executeRawUnsafe(
      `UPDATE Contract SET title=?,startDate=?,endDate=?,value=?,status=?,description=?,updatedAt=datetime('now') WHERE id=?`,
      title, startDate||null, endDate||null, value||0, status||'active', description||null, req.params.id
    );
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE Contract SET status='terminated' WHERE id=?`, req.params.id);
  res.json({ ok: true });
});

// Expiring soon
router.get('/expiring', auth, async (req, res) => {
  await ensureTables(req.db);
  const days = parseInt(req.query.days || 30);
  const rows = await req.db.$queryRawUnsafe(`
    SELECT c.*, cu.name as customerName,
    CAST(julianday(c.endDate) - julianday('now') AS INTEGER) as daysLeft
    FROM Contract c LEFT JOIN Customer cu ON c.customerId=cu.id
    WHERE c.status='active' AND c.endDate IS NOT NULL
    AND julianday(c.endDate) - julianday('now') <= ?
    ORDER BY c.endDate ASC`, days);
  res.json(rows);
});

module.exports = router;
