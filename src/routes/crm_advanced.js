const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Campaign (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT DEFAULT 'email',
    status TEXT DEFAULT 'draft', subject TEXT, content TEXT,
    targetSegment TEXT, scheduledAt TEXT, sentAt TEXT,
    sentCount INTEGER DEFAULT 0, openCount INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Ticket (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, customerId TEXT,
    subject TEXT NOT NULL, description TEXT, priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'open', assignedTo TEXT, category TEXT,
    resolution TEXT, createdAt TEXT DEFAULT (datetime('now')), resolvedAt TEXT
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS CustomerFeedback (
    id TEXT PRIMARY KEY, customerId TEXT, rating INTEGER DEFAULT 5,
    comment TEXT, type TEXT DEFAULT 'general', createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Campaigns ────────────────────────────────────────────────────────────────
router.get('/campaigns', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Campaign ORDER BY createdAt DESC`));
});

router.post('/campaigns', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const id = uuid();
    const { name, type, subject, content, targetSegment, scheduledAt } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO Campaign (id,name,type,subject,content,targetSegment,scheduledAt) VALUES (?,?,?,?,?,?,?)`,
      id, name, type||'email', subject||null, content||null, targetSegment||'all', scheduledAt||null
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/campaigns/:id/send', auth, async (req, res) => {
  try {
    const db = req.db;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Customer WHERE active=1`);
    await db.$executeRawUnsafe(`UPDATE Campaign SET status='sent',sentAt=datetime('now'),sentCount=? WHERE id=?`, cnt.n||0, req.params.id);
    res.json({ ok: true, sentCount: cnt.n||0 });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Support Tickets ────────────────────────────────────────────────────────────
router.get('/tickets', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT t.*, c.name as customerName FROM Ticket t LEFT JOIN Customer c ON t.customerId=c.id ORDER BY t.createdAt DESC`
  );
  res.json(rows);
});

router.post('/tickets', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Ticket`);
    const number = `TKT-${String((cnt.n||0)+1).padStart(5,'0')}`;
    const id = uuid();
    const { customerId, subject, description, priority, category } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO Ticket (id,number,customerId,subject,description,priority,category) VALUES (?,?,?,?,?,?,?)`,
      id, number, customerId||null, subject, description||null, priority||'medium', category||null
    );
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/tickets/:id', auth, async (req, res) => {
  try {
    const { status, assignedTo, resolution } = req.body;
    const resolvedAt = status === 'resolved' ? new Date().toISOString() : null;
    await req.db.$executeRawUnsafe(
      `UPDATE Ticket SET status=?,assignedTo=?,resolution=?,resolvedAt=? WHERE id=?`,
      status, assignedTo||null, resolution||null, resolvedAt, req.params.id
    );
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.get('/tickets/stats', auth, async (req, res) => {
  await ensureTables(req.db);
  const [open]     = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Ticket WHERE status='open'`);
  const [resolved] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Ticket WHERE status='resolved'`);
  const [urgent]   = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Ticket WHERE priority='high' AND status='open'`);
  const byCategory = await req.db.$queryRawUnsafe(`SELECT category, COUNT(*) as n FROM Ticket GROUP BY category ORDER BY n DESC`);
  res.json({ open: open.n||0, resolved: resolved.n||0, urgent: urgent.n||0, byCategory });
});

// ── Customer Feedback ─────────────────────────────────────────────────────────
router.get('/feedback', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT f.*, c.name as customerName FROM CustomerFeedback f LEFT JOIN Customer c ON f.customerId=c.id ORDER BY f.createdAt DESC`
  );
  const [avg] = await req.db.$queryRawUnsafe(`SELECT AVG(rating) as avg FROM CustomerFeedback`);
  res.json({ feedback: rows, avgRating: Math.round((avg?.avg||0)*10)/10 });
});

router.post('/feedback', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO CustomerFeedback (id,customerId,rating,comment,type) VALUES (?,?,?,?,?)`,
      id, req.body.customerId||null, req.body.rating||5, req.body.comment||null, req.body.type||'general'
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── CRM Summary ───────────────────────────────────────────────────────────────
router.get('/full-summary', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const db = req.db;
    const [leads]     = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Lead WHERE status NOT IN ('converted','lost')`).catch(()=>[{n:0}]);
    const [tickets]   = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Ticket WHERE status='open'`);
    const [campaigns] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Campaign WHERE status='sent'`);
    const [avgRating] = await db.$queryRawUnsafe(`SELECT AVG(rating) as v FROM CustomerFeedback`);
    res.json({ leads: leads.n||0, openTickets: tickets.n||0, campaignsSent: campaigns.n||0, avgRating: Math.round((avgRating?.v||0)*10)/10 });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
