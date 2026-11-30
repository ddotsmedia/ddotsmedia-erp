const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Task (
    id TEXT PRIMARY KEY, projectId TEXT, title TEXT NOT NULL, description TEXT,
    assignedTo TEXT, priority TEXT DEFAULT 'medium', status TEXT DEFAULT 'todo',
    dueDate TEXT, estimatedHours REAL DEFAULT 0, actualHours REAL DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now')))`);
}

const FIELDS = ['title','description','assignedTo','priority','status','dueDate','estimatedHours','actualHours','projectId'];

function pick(body, fields) {
  const out = {};
  for (const f of fields) if (body[f] !== undefined) out[f] = body[f];
  return out;
}

router.get('/stats/summary', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [r] = await req.db.$queryRawUnsafe(`SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status='todo' THEN 1 ELSE 0 END) AS todo,
      SUM(CASE WHEN status='in-progress' THEN 1 ELSE 0 END) AS inProgress,
      SUM(CASE WHEN status='review' THEN 1 ELSE 0 END) AS review,
      SUM(CASE WHEN status='done' THEN 1 ELSE 0 END) AS done
      FROM Task`);
    res.json(r);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    if (req.query.status && req.query.status !== 'all') {
      return res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Task WHERE status=? ORDER BY createdAt DESC`, req.query.status));
    }
    res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Task ORDER BY createdAt DESC`));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, FIELDS);
    if (!d.title) return res.status(400).json({ error: 'Task title is required' });
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO Task (id,projectId,title,description,assignedTo,priority,status,dueDate,estimatedHours,actualHours) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      id, d.projectId || null, d.title, d.description || null, d.assignedTo || null, d.priority || 'medium',
      d.status || 'todo', d.dueDate || null, Number(d.estimatedHours) || 0, Number(d.actualHours) || 0);
    res.json({ id });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, FIELDS);
    const keys = Object.keys(d);
    if (!keys.length) return res.json({ ok: true });
    await req.db.$executeRawUnsafe(`UPDATE Task SET ${keys.map(k => `${k}=?`).join(',')} WHERE id=?`, ...keys.map(k => d[k]), req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    await req.db.$executeRawUnsafe(`DELETE FROM Task WHERE id=?`, req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
