const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS DeliveryOrder (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, customerId TEXT, invoiceId TEXT,
    date TEXT DEFAULT (datetime('now')), expectedDate TEXT,
    status TEXT DEFAULT 'pending', driver TEXT, vehicle TEXT,
    items TEXT DEFAULT '[]', notes TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS PickList (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, orderId TEXT,
    status TEXT DEFAULT 'pending', pickedBy TEXT,
    items TEXT DEFAULT '[]', createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

router.get('/deliveries', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT d.*, c.name as customerName FROM DeliveryOrder d LEFT JOIN Customer c ON d.customerId=c.id ORDER BY d.createdAt DESC`
  );
  res.json(rows);
});

router.post('/deliveries', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM DeliveryOrder`);
    const number = `DO-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const { customerId, invoiceId, expectedDate, driver, vehicle, items, notes } = req.body;
    await req.db.$executeRawUnsafe(`INSERT INTO DeliveryOrder (id,number,customerId,invoiceId,expectedDate,driver,vehicle,items,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
      id, number, customerId||null, invoiceId||null, expectedDate||null, driver||null, vehicle||null, JSON.stringify(items||[]), notes||null);
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/deliveries/:id/status', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE DeliveryOrder SET status=? WHERE id=?`, req.body.status, req.params.id);
  res.json({ ok: true });
});

router.get('/picklists', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM PickList ORDER BY createdAt DESC`));
});

router.post('/picklists', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM PickList`);
    const number = `PICK-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO PickList (id,number,orderId,items) VALUES (?,?,?,?)`,
      id, number, req.body.orderId||null, JSON.stringify(req.body.items||[]));
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/picklists/:id/complete', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE PickList SET status='completed',pickedBy=? WHERE id=?`, req.user.name, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
