const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Attendance (
    id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, date TEXT NOT NULL,
    checkIn TEXT, checkOut TEXT, hoursWorked REAL DEFAULT 0,
    status TEXT DEFAULT 'present', overtime REAL DEFAULT 0,
    notes TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Leave (
    id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, type TEXT NOT NULL,
    fromDate TEXT NOT NULL, toDate TEXT NOT NULL, days REAL DEFAULT 1,
    reason TEXT, status TEXT DEFAULT 'pending', approvedBy TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Department (
    id TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL, managerId TEXT,
    description TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS KPI (
    id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, title TEXT NOT NULL,
    target REAL DEFAULT 0, achieved REAL DEFAULT 0, unit TEXT,
    period TEXT, notes TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Training (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT,
    employeeId TEXT, provider TEXT, startDate TEXT, endDate TEXT,
    cost REAL DEFAULT 0, status TEXT DEFAULT 'planned',
    certificate TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS PaySlip (
    id TEXT PRIMARY KEY, salaryId TEXT NOT NULL, employeeId TEXT NOT NULL,
    month TEXT NOT NULL, data TEXT NOT NULL, generatedAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Attendance ────────────────────────────────────────────────────────────────
router.get('/attendance', auth, async (req, res) => {
  await ensureTables(req.db);
  const { month, employeeId } = req.query;
  let q = `SELECT a.*, e.name as empName, e.empNo, e.department FROM Attendance a LEFT JOIN Employee e ON a.employeeId=e.id WHERE 1=1`;
  const args = [];
  if (month) { q += ` AND a.date LIKE ?`; args.push(`${month}%`); }
  if (employeeId) { q += ` AND a.employeeId=?`; args.push(employeeId); }
  q += ` ORDER BY a.date DESC LIMIT 500`;
  res.json(await req.db.$queryRawUnsafe(q, ...args));
});

router.post('/attendance', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { employeeId, date, checkIn, checkOut, status, notes } = req.body;
    let hoursWorked = 0, overtime = 0;
    if (checkIn && checkOut) {
      const h = (new Date(`${date}T${checkOut}`) - new Date(`${date}T${checkIn}`)) / 3600000;
      hoursWorked = Math.max(0, h);
      overtime = Math.max(0, hoursWorked - 8);
    }
    const existing = await req.db.$queryRawUnsafe(`SELECT id FROM Attendance WHERE employeeId=? AND date=?`, employeeId, date);
    if (existing.length) {
      await req.db.$executeRawUnsafe(`UPDATE Attendance SET checkIn=?,checkOut=?,hoursWorked=?,status=?,overtime=?,notes=? WHERE employeeId=? AND date=?`,
        checkIn||null, checkOut||null, hoursWorked, status||'present', overtime, notes||null, employeeId, date);
    } else {
      await req.db.$executeRawUnsafe(`INSERT INTO Attendance (id,employeeId,date,checkIn,checkOut,hoursWorked,status,overtime,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
        uuid(), employeeId, date, checkIn||null, checkOut||null, hoursWorked, status||'present', overtime, notes||null);
    }
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/attendance/bulk', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { month } = req.body;
    const emps = await req.db.$queryRawUnsafe(`SELECT id FROM Employee WHERE active=1`);
    const days = new Date(month.split('-')[0], month.split('-')[1], 0).getDate();
    let count = 0;
    for (const e of emps) {
      for (let d = 1; d <= days; d++) {
        const date = `${month}-${String(d).padStart(2,'0')}`;
        const dow = new Date(date).getDay();
        if (dow === 5 || dow === 6) continue; // Friday & Saturday off (UAE weekend)
        const ex = await req.db.$queryRawUnsafe(`SELECT id FROM Attendance WHERE employeeId=? AND date=?`, e.id, date);
        if (!ex.length) {
          await req.db.$executeRawUnsafe(`INSERT INTO Attendance (id,employeeId,date,checkIn,checkOut,hoursWorked,status) VALUES (?,?,?,?,?,?,?)`,
            uuid(), e.id, date, '09:00', '18:00', 9, 'present');
          count++;
        }
      }
    }
    res.json({ ok: true, count });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Leave Management ──────────────────────────────────────────────────────────
router.get('/leaves', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT l.*, e.name as empName, e.empNo FROM Leave l LEFT JOIN Employee e ON l.employeeId=e.id ORDER BY l.createdAt DESC LIMIT 200`
  );
  res.json(rows);
});

router.post('/leaves', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { employeeId, type, fromDate, toDate, reason } = req.body;
    const days = Math.ceil((new Date(toDate) - new Date(fromDate)) / 86400000) + 1;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO Leave (id,employeeId,type,fromDate,toDate,days,reason) VALUES (?,?,?,?,?,?,?)`,
      id, employeeId, type, fromDate, toDate, days, reason||null);
    res.json({ id, days });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/leaves/:id', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE Leave SET status=?,approvedBy=? WHERE id=?`,
    req.body.status, req.user.name, req.params.id);
  res.json({ ok: true });
});

// ── Leave balance calculation ─────────────────────────────────────────────────
router.get('/leave-balance/:employeeId', auth, async (req, res) => {
  await ensureTables(req.db);
  const year = new Date().getFullYear();
  const taken = await req.db.$queryRawUnsafe(
    `SELECT type, SUM(days) as total FROM Leave WHERE employeeId=? AND status='approved' AND fromDate LIKE ? GROUP BY type`,
    req.params.employeeId, `${year}%`
  );
  const entitlement = { annual: 30, sick: 15, emergency: 5, maternity: 60, unpaid: 0 };
  const result = {};
  for (const [type, days] of Object.entries(entitlement)) {
    const used = taken.find(t => t.type === type)?.total || 0;
    result[type] = { entitlement: days, used, balance: days - used };
  }
  res.json(result);
});

// ── Departments ───────────────────────────────────────────────────────────────
router.get('/departments', auth, async (req, res) => {
  await ensureTables(req.db);
  const depts = await req.db.$queryRawUnsafe(`SELECT * FROM Department ORDER BY name`);
  const result = [];
  for (const d of depts) {
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Employee WHERE department=? AND active=1`, d.name);
    result.push({ ...d, headcount: cnt.n || 0 });
  }
  // Also get departments from employees not in Department table
  const empDepts = await req.db.$queryRawUnsafe(`SELECT DISTINCT department, COUNT(*) as n FROM Employee WHERE active=1 AND department IS NOT NULL GROUP BY department`);
  for (const ed of empDepts) {
    if (!result.find(d => d.name === ed.department)) {
      result.push({ id: uuid(), name: ed.department, headcount: ed.n });
    }
  }
  res.json(result);
});

router.post('/departments', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO Department (id,name,managerId,description) VALUES (?,?,?,?)`,
      id, req.body.name, req.body.managerId||null, req.body.description||null);
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── KPI Tracking ──────────────────────────────────────────────────────────────
router.get('/kpis', auth, async (req, res) => {
  await ensureTables(req.db);
  const { employeeId } = req.query;
  const q = employeeId
    ? `SELECT k.*, e.name as empName FROM KPI k LEFT JOIN Employee e ON k.employeeId=e.id WHERE k.employeeId=? ORDER BY k.createdAt DESC`
    : `SELECT k.*, e.name as empName FROM KPI k LEFT JOIN Employee e ON k.employeeId=e.id ORDER BY k.createdAt DESC LIMIT 100`;
  res.json(await req.db.$queryRawUnsafe(q, ...(employeeId ? [employeeId] : [])));
});

router.post('/kpis', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { employeeId, title, target, achieved, unit, period, notes } = req.body;
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO KPI (id,employeeId,title,target,achieved,unit,period,notes) VALUES (?,?,?,?,?,?,?,?)`,
      id, employeeId, title, target||0, achieved||0, unit||null, period||null, notes||null);
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/kpis/:id', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE KPI SET achieved=?,notes=? WHERE id=?`,
    req.body.achieved||0, req.body.notes||null, req.params.id);
  res.json({ ok: true });
});

// ── Training ──────────────────────────────────────────────────────────────────
router.get('/trainings', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT t.*, e.name as empName FROM Training t LEFT JOIN Employee e ON t.employeeId=e.id ORDER BY t.createdAt DESC`
  );
  res.json(rows);
});

router.post('/trainings', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const id = uuid();
    const { title, description, employeeId, provider, startDate, endDate, cost } = req.body;
    await req.db.$executeRawUnsafe(`INSERT INTO Training (id,title,description,employeeId,provider,startDate,endDate,cost) VALUES (?,?,?,?,?,?,?,?)`,
      id, title, description||null, employeeId||null, provider||null, startDate||null, endDate||null, cost||0);
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/trainings/:id/complete', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE Training SET status='completed',certificate=? WHERE id=?`,
    req.body.certificate||null, req.params.id);
  res.json({ ok: true });
});

// ── Payslip generation ────────────────────────────────────────────────────────
router.post('/payslip/:salaryId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [sal] = await req.db.$queryRawUnsafe(`SELECT * FROM Salary WHERE id=?`, req.params.salaryId);
    if (!sal) return res.status(404).json({ error: 'Salary not found' });
    const [emp] = await req.db.$queryRawUnsafe(`SELECT * FROM Employee WHERE id=?`, sal.employeeId);
    const [settings] = await req.db.$queryRawUnsafe(`SELECT * FROM CompanySettings WHERE id='main' LIMIT 1`).catch(()=>[{}]);
    const data = JSON.stringify({ salary: sal, employee: emp, company: settings||{}, generatedAt: new Date().toISOString() });
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT OR REPLACE INTO PaySlip (id,salaryId,employeeId,month,data) VALUES (?,?,?,?,?)`,
      id, sal.id, sal.employeeId, sal.month, data);
    res.json({ id, salary: sal, employee: emp, company: settings||{} });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Gratuity calculation (UAE law) ────────────────────────────────────────────
router.get('/gratuity/:employeeId', auth, async (req, res) => {
  try {
    const [emp] = await req.db.$queryRawUnsafe(`SELECT * FROM Employee WHERE id=?`, req.params.employeeId);
    if (!emp || !emp.joiningDate) return res.json({ gratuity: 0, years: 0 });
    const years = (new Date() - new Date(emp.joiningDate)) / (365.25 * 86400000);
    const dailySalary = emp.basicSalary / 30;
    let gratuity = 0;
    if (years >= 1 && years < 5) {
      gratuity = dailySalary * 21 * years;
    } else if (years >= 5) {
      gratuity = (dailySalary * 21 * 5) + (dailySalary * 30 * (years - 5));
    }
    // Cap at 2 years total salary
    const cap = emp.basicSalary * 24;
    gratuity = Math.min(gratuity, cap);
    res.json({ gratuity: Math.round(gratuity * 100) / 100, years: Math.round(years * 100) / 100, dailySalary, cappedAt: cap });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── HR Summary ────────────────────────────────────────────────────────────────
router.get('/summary', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const month = req.query.month || new Date().toISOString().substring(0,7);
    const [empCount]  = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Employee WHERE active=1`);
    const [present]   = await req.db.$queryRawUnsafe(`SELECT COUNT(DISTINCT employeeId) as n FROM Attendance WHERE date=date('now') AND status='present'`);
    const [onLeave]   = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Leave WHERE status='approved' AND fromDate<=date('now') AND toDate>=date('now')`);
    const [pending]   = await req.db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Leave WHERE status='pending'`);
    const [payroll]   = await req.db.$queryRawUnsafe(`SELECT SUM(netSalary) as v FROM Salary WHERE month=?`, month);
    const [overtime]  = await req.db.$queryRawUnsafe(`SELECT SUM(overtime) as v FROM Attendance WHERE date LIKE ?`, `${month}%`);
    const byDept      = await req.db.$queryRawUnsafe(`SELECT department, COUNT(*) as n FROM Employee WHERE active=1 GROUP BY department ORDER BY n DESC`);
    res.json({ employees: empCount.n||0, presentToday: present.n||0, onLeave: onLeave.n||0, pendingLeaves: pending.n||0, monthlyPayroll: payroll.v||0, totalOvertime: overtime.v||0, byDept });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
