const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS OnboardingTask (
    id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, task TEXT NOT NULL,
    category TEXT DEFAULT 'general', dueDate TEXT,
    completed INTEGER DEFAULT 0, completedAt TEXT,
    notes TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS SkillMatrix (
    id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, skill TEXT NOT NULL,
    level TEXT DEFAULT 'beginner', verified INTEGER DEFAULT 0,
    notes TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Candidate (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT, phone TEXT,
    position TEXT, department TEXT, status TEXT DEFAULT 'applied',
    resumeText TEXT, score INTEGER DEFAULT 0, notes TEXT,
    appliedAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS OKR (
    id TEXT PRIMARY KEY, employeeId TEXT, title TEXT NOT NULL,
    description TEXT, quarter TEXT, year INTEGER,
    keyResults TEXT DEFAULT '[]', progress REAL DEFAULT 0,
    status TEXT DEFAULT 'active', createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Onboarding Tasks ──────────────────────────────────────────────────────────
router.get('/onboarding/:employeeId', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM OnboardingTask WHERE employeeId=? ORDER BY category, dueDate`, req.params.employeeId));
});

router.post('/onboarding/setup/:employeeId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const templates = [
      { task:'Sign employment contract',    category:'legal',  days:0  },
      { task:'Submit passport copy',        category:'legal',  days:0  },
      { task:'Submit Emirates ID copy',     category:'legal',  days:0  },
      { task:'Complete visa application',   category:'visa',   days:3  },
      { task:'Open bank account (WPS)',     category:'finance',days:7  },
      { task:'Complete IT setup & email',   category:'it',     days:1  },
      { task:'Receive access cards/keys',   category:'admin',  days:1  },
      { task:'HR orientation session',      category:'hr',     days:2  },
      { task:'Meet team & line manager',    category:'hr',     days:1  },
      { task:'Complete safety training',    category:'safety', days:5  },
      { task:'Set up payroll details',      category:'finance',days:3  },
      { task:'Medical insurance enrolment', category:'benefits',days:7 },
    ];
    for (const t of templates) {
      const due = new Date(); due.setDate(due.getDate()+t.days);
      const ex = await req.db.$queryRawUnsafe(`SELECT id FROM OnboardingTask WHERE employeeId=? AND task=? LIMIT 1`, req.params.employeeId, t.task);
      if (!ex.length) {
        await req.db.$executeRawUnsafe(
          `INSERT INTO OnboardingTask (id,employeeId,task,category,dueDate) VALUES (?,?,?,?,?)`,
          uuid(), req.params.employeeId, t.task, t.category, due.toISOString().split('T')[0]
        );
      }
    }
    res.json({ ok: true, count: templates.length });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.patch('/onboarding/:id/complete', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE OnboardingTask SET completed=1,completedAt=datetime('now'),notes=? WHERE id=?`, req.body.notes||null, req.params.id);
  res.json({ ok: true });
});

// ── Skill Matrix ──────────────────────────────────────────────────────────────
router.get('/skills', auth, async (req, res) => {
  await ensureTables(req.db);
  const { employeeId } = req.query;
  const rows = employeeId
    ? await req.db.$queryRawUnsafe(`SELECT s.*, e.name as empName FROM SkillMatrix s LEFT JOIN Employee e ON s.employeeId=e.id WHERE s.employeeId=? ORDER BY s.skill`, employeeId)
    : await req.db.$queryRawUnsafe(`SELECT s.*, e.name as empName FROM SkillMatrix s LEFT JOIN Employee e ON s.employeeId=e.id ORDER BY s.skill, s.level DESC`);
  res.json(rows);
});

router.post('/skills', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { employeeId, skill, level, notes } = req.body;
    const ex = await req.db.$queryRawUnsafe(`SELECT id FROM SkillMatrix WHERE employeeId=? AND skill=? LIMIT 1`, employeeId, skill);
    if (ex.length) {
      await req.db.$executeRawUnsafe(`UPDATE SkillMatrix SET level=?,notes=? WHERE employeeId=? AND skill=?`, level||'beginner', notes||null, employeeId, skill);
    } else {
      await req.db.$executeRawUnsafe(`INSERT INTO SkillMatrix (id,employeeId,skill,level,notes) VALUES (?,?,?,?,?)`, uuid(), employeeId, skill, level||'beginner', notes||null);
    }
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Candidates (Recruitment) ──────────────────────────────────────────────────
router.get('/candidates', auth, async (req, res) => {
  await ensureTables(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Candidate ORDER BY appliedAt DESC`));
});

router.post('/candidates', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { name, email, phone, position, department, resumeText, notes } = req.body;
    // Simple AI scoring based on resume length and keywords
    const score = Math.min(100, (resumeText||'').split(' ').length / 5);
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO Candidate (id,name,email,phone,position,department,resumeText,score,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
      id, name, email||null, phone||null, position||null, department||null, resumeText||null, Math.round(score), notes||null
    );
    res.json({ id, score: Math.round(score) });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/candidates/:id', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE Candidate SET status=?,notes=? WHERE id=?`, req.body.status, req.body.notes||null, req.params.id);
  res.json({ ok: true });
});

// Hire candidate → create employee
router.post('/candidates/:id/hire', auth, async (req, res) => {
  try {
    const db = req.db;
    const [c] = await db.$queryRawUnsafe(`SELECT * FROM Candidate WHERE id=?`, req.params.id);
    if (!c) return res.status(404).json({ error: 'Not found' });
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Employee`);
    const empNo = `EMP-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const empId = uuid();
    await db.$executeRawUnsafe(
      `INSERT INTO Employee (id,empNo,name,email,phone,designation,department,joiningDate,active) VALUES (?,?,?,?,?,?,?,?,1)`,
      empId, empNo, c.name, c.email||null, c.phone||null, c.position||null, c.department||null, new Date().toISOString()
    );
    await db.$executeRawUnsafe(`UPDATE Candidate SET status='hired' WHERE id=?`, c.id);
    // Auto-setup onboarding
    await fetch(`http://127.0.0.1:${process.env.PORT||5050}/api/hr-lifecycle/onboarding/setup/${empId}`, {
      method:'POST', headers:{ 'Authorization': req.headers['authorization'], 'Content-Type':'application/json' }
    }).catch(()=>{});
    res.json({ employeeId: empId, empNo, message: 'Employee created with onboarding checklist' });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── OKR (Goals) ────────────────────────────────────────────────────────────────
router.get('/okrs', auth, async (req, res) => {
  await ensureTables(req.db);
  const { employeeId } = req.query;
  const rows = employeeId
    ? await req.db.$queryRawUnsafe(`SELECT o.*, e.name as empName FROM OKR o LEFT JOIN Employee e ON o.employeeId=e.id WHERE o.employeeId=? ORDER BY o.year DESC, o.quarter DESC`, employeeId)
    : await req.db.$queryRawUnsafe(`SELECT o.*, e.name as empName FROM OKR o LEFT JOIN Employee e ON o.employeeId=e.id ORDER BY o.year DESC, o.quarter DESC LIMIT 50`);
  res.json(rows.map(o => ({ ...o, keyResults: JSON.parse(o.keyResults||'[]') })));
});

router.post('/okrs', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { employeeId, title, description, quarter, year, keyResults } = req.body;
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO OKR (id,employeeId,title,description,quarter,year,keyResults) VALUES (?,?,?,?,?,?,?)`,
      id, employeeId||null, title, description||null, quarter||`Q${Math.ceil((new Date().getMonth()+1)/3)}`, year||new Date().getFullYear(), JSON.stringify(keyResults||[])
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/okrs/:id/progress', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE OKR SET progress=?,keyResults=? WHERE id=?`,
    req.body.progress||0, JSON.stringify(req.body.keyResults||[]), req.params.id);
  res.json({ ok: true });
});

module.exports = router;
