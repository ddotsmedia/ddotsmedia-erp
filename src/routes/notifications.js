const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Notification (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL, message TEXT,
    link TEXT, read INTEGER DEFAULT 0, userId TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS AuditLog (
    id TEXT PRIMARY KEY, userId TEXT, userName TEXT, action TEXT NOT NULL,
    module TEXT, recordId TEXT, details TEXT,
    ipAddress TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

router.get('/', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT * FROM Notification WHERE (userId=? OR userId IS NULL) ORDER BY createdAt DESC LIMIT 50`, req.user.id
  );
  res.json(rows);
});

router.post('/mark-read', auth, async (req, res) => {
  await ensureTables(req.db);
  await req.db.$executeRawUnsafe(`UPDATE Notification SET read=1 WHERE userId=? OR userId IS NULL`, req.user.id);
  res.json({ ok: true });
});

router.post('/mark-read/:id', auth, async (req, res) => {
  await ensureTables(req.db);
  await req.db.$executeRawUnsafe(`UPDATE Notification SET read=1 WHERE id=?`, req.params.id);
  res.json({ ok: true });
});

// Auto-generate notifications based on business rules
router.all('/auto-check', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const db = req.db;
    const notifications = [];

    // Expiring documents
    const in30 = new Date(); in30.setDate(in30.getDate()+30);
    const expiring = await db.$queryRawUnsafe(
      `SELECT name, visaExpiry, passportExpiry, emiratesExpiry FROM Employee WHERE active=1 AND (visaExpiry<=? OR passportExpiry<=? OR emiratesExpiry<=?)`,
      in30.toISOString(), in30.toISOString(), in30.toISOString()
    );
    for (const e of expiring) {
      notifications.push({ type:'warning', title:'Document Expiring', message:`${e.name} has document(s) expiring within 30 days`, link:'/employees' });
    }

    // Overdue invoices
    const overdue = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Invoice WHERE status='overdue'`);
    if (overdue[0]?.n > 0) notifications.push({ type:'error', title:'Overdue Invoices', message:`${overdue[0].n} invoice(s) are overdue`, link:'/invoices' });

    // Low stock
    const lowStock = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Product WHERE active=1 AND stock<=minStock`);
    if (lowStock[0]?.n > 0) notifications.push({ type:'warning', title:'Low Stock Alert', message:`${lowStock[0].n} product(s) are below minimum stock`, link:'/products' });

    // PDC due soon
    const in7 = new Date(); in7.setDate(in7.getDate()+7);
    const pdcDue = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM PDCCheque WHERE status='pending' AND chequeDate<=?`, in7.toISOString().split('T')[0]);
    if (pdcDue[0]?.n > 0) notifications.push({ type:'info', title:'PDC Due Soon', message:`${pdcDue[0].n} cheque(s) due within 7 days`, link:'/pdc' });

    // Save new notifications (avoid duplicates by checking today)
    const today = new Date().toISOString().split('T')[0];
    for (const n of notifications) {
      const ex = await db.$queryRawUnsafe(`SELECT id FROM Notification WHERE title=? AND createdAt LIKE ?`, n.title, `${today}%`);
      if (!ex.length) {
        await db.$executeRawUnsafe(`INSERT INTO Notification (id,type,title,message,link) VALUES (?,?,?,?,?)`,
          uuid(), n.type, n.title, n.message||null, n.link||null);
      }
    }
    res.json({ generated: notifications.length, notifications });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Audit log
router.get('/audit', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(`SELECT * FROM AuditLog ORDER BY createdAt DESC LIMIT 200`);
  res.json(rows);
});

router.post('/audit', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { action, module, recordId, details } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO AuditLog (id,userId,userName,action,module,recordId,details) VALUES (?,?,?,?,?,?,?)`,
      uuid(), req.user.id, req.user.name, action, module||null, recordId||null, details||null
    );
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
