const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Lead (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, company TEXT, email TEXT, phone TEXT,
    source TEXT DEFAULT 'manual', status TEXT DEFAULT 'new',
    estimatedValue REAL DEFAULT 0, notes TEXT, assignedTo TEXT,
    followUpDate TEXT, createdAt TEXT DEFAULT (datetime('now')),
    updatedAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Activity (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, subject TEXT NOT NULL,
    description TEXT, relatedTo TEXT, relatedId TEXT,
    dueDate TEXT, done INTEGER DEFAULT 0, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Note (
    id TEXT PRIMARY KEY, relatedTo TEXT NOT NULL, relatedId TEXT NOT NULL,
    content TEXT NOT NULL, createdBy TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Leads ──────────────────────────────────────────────────────────────────────
router.get('/leads', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(`SELECT * FROM Lead ORDER BY createdAt DESC`);
  res.json(rows);
});

router.post('/leads', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { name, company, email, phone, source, estimatedValue, notes, followUpDate } = req.body;
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO Lead (id,name,company,email,phone,source,estimatedValue,notes,followUpDate)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      id, name, company||null, email||null, phone||null, source||'manual',
      estimatedValue||0, notes||null, followUpDate||null
    );
    const [row] = await req.db.$queryRawUnsafe(`SELECT * FROM Lead WHERE id=?`, id);
    res.json(row);
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/leads/:id', auth, async (req, res) => {
  try {
    const { status, notes, followUpDate, estimatedValue } = req.body;
    await req.db.$executeRawUnsafe(
      `UPDATE Lead SET status=?,notes=?,followUpDate=?,estimatedValue=?,updatedAt=datetime('now') WHERE id=?`,
      status, notes||null, followUpDate||null, estimatedValue||0, req.params.id
    );
    const [row] = await req.db.$queryRawUnsafe(`SELECT * FROM Lead WHERE id=?`, req.params.id);
    res.json(row);
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// Convert lead to customer
router.post('/leads/:id/convert', auth, async (req, res) => {
  try {
    const db = req.db;
    const [lead] = await db.$queryRawUnsafe(`SELECT * FROM Lead WHERE id=?`, req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Customer`);
    const code = `CUST-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    await db.$executeRawUnsafe(
      `INSERT INTO Customer (id,code,name,email,phone,type,notes) VALUES (?,?,?,?,?,?,?)`,
      id, code, lead.company||lead.name, lead.email||null, lead.phone||null, 'company',
      `Converted from lead: ${lead.name}`
    );
    await db.$executeRawUnsafe(`UPDATE Lead SET status='converted',updatedAt=datetime('now') WHERE id=?`, lead.id);
    res.json({ customerId: id, code });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Activities ────────────────────────────────────────────────────────────────
router.get('/activities', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT * FROM Activity ORDER BY done ASC, dueDate ASC, createdAt DESC LIMIT 100`
  );
  res.json(rows);
});

router.post('/activities', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { type, subject, description, relatedTo, relatedId, dueDate } = req.body;
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO Activity (id,type,subject,description,relatedTo,relatedId,dueDate)
       VALUES (?,?,?,?,?,?,?)`,
      id, type||'task', subject, description||null, relatedTo||null, relatedId||null, dueDate||null
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/activities/:id/done', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE Activity SET done=1 WHERE id=?`, req.params.id);
  res.json({ ok: true });
});

// ── Notes ─────────────────────────────────────────────────────────────────────
router.get('/notes/:relatedTo/:relatedId', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT * FROM Note WHERE relatedTo=? AND relatedId=? ORDER BY createdAt DESC`,
    req.params.relatedTo, req.params.relatedId
  );
  res.json(rows);
});

router.post('/notes', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { relatedTo, relatedId, content } = req.body;
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO Note (id,relatedTo,relatedId,content,createdBy) VALUES (?,?,?,?,?)`,
      id, relatedTo, relatedId, content, req.user.name
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── CRM Summary ───────────────────────────────────────────────────────────────
router.get('/summary', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const db = req.db;
    const [leads]      = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Lead WHERE status NOT IN ('converted','lost')`);
    const [converted]  = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Lead WHERE status='converted'`);
    const [pipeline]   = await db.$queryRawUnsafe(`SELECT SUM(estimatedValue) as v FROM Lead WHERE status NOT IN ('converted','lost')`);
    const [activities] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Activity WHERE done=0`);
    const followUps    = await db.$queryRawUnsafe(
      `SELECT * FROM Lead WHERE followUpDate IS NOT NULL AND followUpDate<=date('now','+7 days')
       AND status NOT IN ('converted','lost') ORDER BY followUpDate ASC LIMIT 10`
    );
    const byStatus = await db.$queryRawUnsafe(
      `SELECT status, COUNT(*) as n FROM Lead GROUP BY status ORDER BY n DESC`
    );
    res.json({ leads: leads.n, converted: converted.n, pipeline: pipeline.v||0, openActivities: activities.n, followUps, byStatus });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;

// ── Lead Notes ────────────────────────────────────────────────────────────────
router.get('/leads/:id/notes', auth, async (req, res) => {
  await ensureTables(req.db);
  const notes = await req.db.$queryRawUnsafe(`SELECT * FROM Note WHERE relatedTo='lead' AND relatedId=? ORDER BY createdAt DESC`, req.params.id);
  res.json(notes);
});

router.post('/leads/:id/notes', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO Note (id,relatedTo,relatedId,content,createdBy) VALUES (?,?,?,?,?)`,
      id, 'lead', req.params.id, req.body.content, req.body.createdBy||null);
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Lead Full Update ──────────────────────────────────────────────────────────
router.put('/leads/:id', auth, async (req, res) => {
  try {
    const { name, company, email, phone, source, status, estimatedValue, notes, followUpDate, assignedTo, priority, tags } = req.body;
    await req.db.$executeRawUnsafe(
      `UPDATE Lead SET name=?,company=?,email=?,phone=?,source=?,status=?,estimatedValue=?,notes=?,followUpDate=?,assignedTo=?,updatedAt=datetime('now') WHERE id=?`,
      name, company||null, email||null, phone||null, source||'manual', status||'new',
      estimatedValue||0, notes||null, followUpDate||null, assignedTo||null, req.params.id
    );
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Delete Lead ────────────────────────────────────────────────────────────────
router.delete('/leads/:id', auth, async (req, res) => {
  try {
    await req.db.$executeRawUnsafe(`DELETE FROM Lead WHERE id=?`, req.params.id);
    await req.db.$executeRawUnsafe(`DELETE FROM Note WHERE relatedTo='lead' AND relatedId=?`, req.params.id);
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Bulk Lead Update ──────────────────────────────────────────────────────────
router.post('/leads/bulk', auth, async (req, res) => {
  try {
    const { ids, status, assignedTo } = req.body;
    for (const id of ids) {
      if (status) await req.db.$executeRawUnsafe(`UPDATE Lead SET status=?,updatedAt=datetime('now') WHERE id=?`, status, id);
      if (assignedTo) await req.db.$executeRawUnsafe(`UPDATE Lead SET assignedTo=?,updatedAt=datetime('now') WHERE id=?`, assignedTo, id);
    }
    res.json({ ok: true, updated: ids.length });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Lead Stats by Source ───────────────────────────────────────────────────────
router.get('/leads/stats/sources', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(`
    SELECT source, COUNT(*) as count, 
    SUM(estimatedValue) as totalValue,
    SUM(CASE WHEN status='won' THEN 1 ELSE 0 END) as won
    FROM Lead GROUP BY source ORDER BY count DESC`);
  res.json(rows);
});

// ── Lead Timeline (all activity for a lead) ────────────────────────────────────
router.get('/leads/:id/timeline', auth, async (req, res) => {
  await ensureTables(req.db);
  const notes = await req.db.$queryRawUnsafe(`SELECT id,'note' as type, content as subject, createdAt FROM Note WHERE relatedTo='lead' AND relatedId=?`, req.params.id);
  const activities = await req.db.$queryRawUnsafe(`SELECT id,type, subject, dueDate as date, done, createdAt FROM Activity WHERE relatedTo='lead' AND relatedId=?`, req.params.id);
  const timeline = [...notes, ...activities].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  res.json(timeline);
});

// ── Email Activity ─────────────────────────────────────────────────────────────
router.post('/leads/:id/email', auth, async (req, res) => {
  try {
    const db = req.db;
    const [lead] = await db.$queryRawUnsafe(`SELECT * FROM Lead WHERE id=?`, req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    const [settings] = await db.$queryRawUnsafe(`SELECT * FROM CompanySettings WHERE id='main' LIMIT 1`).catch(()=>[{}]);
    const { sendEmail } = require('./email');
    const result = await sendEmail({
      to: lead.email,
      subject: req.body.subject || `Message from ${settings?.companyName || 'DdotsMedia ERP'}`,
      html: `<div style="font-family:Arial,sans-serif;padding:20px"><p>${(req.body.message||'').replace(/\n/g,'<br/>')}</p><br/><p>Best regards,<br/>${settings?.companyName||'DdotsMedia ERP'}</p></div>`,
      settings: settings||{}
    });
    // Log activity
    await db.$executeRawUnsafe(`INSERT INTO Activity (id,type,subject,description,relatedTo,relatedId,done) VALUES (?,?,?,?,?,?,1)`,
      uuid(), 'email', req.body.subject||'Email sent', req.body.message, 'lead', req.params.id);
    res.json(result);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Customer Interaction History ───────────────────────────────────────────────
router.get('/customers/:id/interactions', auth, async (req, res) => {
  await ensureTables(req.db);
  const notes = await req.db.$queryRawUnsafe(`SELECT id,'note' as type,content as subject,createdAt FROM Note WHERE relatedTo='customer' AND relatedId=?`, req.params.id);
  const activities = await req.db.$queryRawUnsafe(`SELECT id,type,subject,createdAt FROM Activity WHERE relatedTo='customer' AND relatedId=?`, req.params.id);
  const all = [...notes,...activities].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  res.json(all);
});

router.post('/customers/:id/notes', auth, async (req, res) => {
  try {
    const id = uuid();
    await req.db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Note (id TEXT PRIMARY KEY, relatedTo TEXT NOT NULL, relatedId TEXT NOT NULL, content TEXT NOT NULL, createdBy TEXT, createdAt TEXT DEFAULT (datetime('now')))`);
    await req.db.$executeRawUnsafe(`INSERT INTO Note (id,relatedTo,relatedId,content,createdBy) VALUES (?,?,?,?,?)`,
      id, 'customer', req.params.id, req.body.content, req.body.createdBy||null);
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});
