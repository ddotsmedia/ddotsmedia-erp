const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Project (
    id TEXT PRIMARY KEY, code TEXT UNIQUE, name TEXT NOT NULL, customerId TEXT,
    manager TEXT, status TEXT DEFAULT 'planning', priority TEXT DEFAULT 'medium',
    startDate TEXT, endDate TEXT, budget REAL DEFAULT 0, progress REAL DEFAULT 0,
    description TEXT, createdAt TEXT DEFAULT (datetime('now')))`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Task (
    id TEXT PRIMARY KEY, projectId TEXT, title TEXT NOT NULL, description TEXT,
    assignedTo TEXT, priority TEXT DEFAULT 'medium', status TEXT DEFAULT 'todo',
    dueDate TEXT, estimatedHours REAL DEFAULT 0, actualHours REAL DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now')))`);
}

const PROJECT_FIELDS = ['name','customerId','manager','status','priority','startDate','endDate','budget','progress','description'];
const TASK_FIELDS = ['title','description','assignedTo','priority','status','dueDate','estimatedHours','actualHours'];

function pick(body, fields) {
  const out = {};
  for (const f of fields) if (body[f] !== undefined) out[f] = body[f];
  return out;
}

router.get('/', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    res.json(await req.db.$queryRawUnsafe(
      `SELECT p.*, c.name AS customerName FROM Project p LEFT JOIN Customer c ON c.id = p.customerId ORDER BY p.createdAt DESC`));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) AS n FROM Project`);
    const code = `PRJ-${new Date().getFullYear()}-${String((cnt.n || 0) + 1).padStart(4, '0')}`;
    const id = uuid();
    const d = pick(req.body, PROJECT_FIELDS);
    if (!d.name) return res.status(400).json({ error: 'Project name is required' });
    await req.db.$executeRawUnsafe(
      `INSERT INTO Project (id,code,name,customerId,manager,status,priority,startDate,endDate,budget,progress,description) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      id, code, d.name, d.customerId || null, d.manager || null, d.status || 'planning', d.priority || 'medium',
      d.startDate || null, d.endDate || null, Number(d.budget) || 0, Number(d.progress) || 0, d.description || null);
    res.json({ id, code });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, PROJECT_FIELDS);
    const keys = Object.keys(d);
    if (!keys.length) return res.json({ ok: true });
    await req.db.$executeRawUnsafe(
      `UPDATE Project SET ${keys.map(k => `${k}=?`).join(',')} WHERE id=?`, ...keys.map(k => d[k]), req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/:id/tasks', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Task WHERE projectId=? ORDER BY createdAt DESC`, req.params.id));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/:id/tasks', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, TASK_FIELDS);
    if (!d.title) return res.status(400).json({ error: 'Task title is required' });
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO Task (id,projectId,title,description,assignedTo,priority,status,dueDate,estimatedHours,actualHours) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      id, req.params.id, d.title, d.description || null, d.assignedTo || null, d.priority || 'medium',
      d.status || 'todo', d.dueDate || null, Number(d.estimatedHours) || 0, Number(d.actualHours) || 0);
    res.json({ id });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.patch('/:id/tasks/:taskId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, TASK_FIELDS);
    const keys = Object.keys(d);
    if (!keys.length) return res.json({ ok: true });
    await req.db.$executeRawUnsafe(
      `UPDATE Task SET ${keys.map(k => `${k}=?`).join(',')} WHERE id=? AND projectId=?`,
      ...keys.map(k => d[k]), req.params.taskId, req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
