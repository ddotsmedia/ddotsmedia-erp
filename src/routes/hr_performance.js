const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS PerformanceReview (
    id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, reviewerId TEXT,
    period TEXT NOT NULL, overallRating REAL DEFAULT 0,
    technicalScore REAL DEFAULT 0, communicationScore REAL DEFAULT 0,
    teamworkScore REAL DEFAULT 0, leadershipScore REAL DEFAULT 0,
    strengths TEXT, improvements TEXT, goals TEXT,
    status TEXT DEFAULT 'draft', createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ShiftSchedule (
    id TEXT PRIMARY KEY, employeeId TEXT NOT NULL, date TEXT NOT NULL,
    shiftType TEXT DEFAULT 'morning', startTime TEXT, endTime TEXT,
    notes TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ── Performance Reviews ───────────────────────────────────────────────────────
router.get('/reviews', auth, async (req, res) => {
  await ensureTables(req.db);
  const rows = await req.db.$queryRawUnsafe(
    `SELECT r.*, e.name as empName, e.empNo, e.designation FROM PerformanceReview r LEFT JOIN Employee e ON r.employeeId=e.id ORDER BY r.createdAt DESC`
  );
  res.json(rows);
});

router.post('/reviews', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { employeeId, period, technicalScore, communicationScore, teamworkScore, leadershipScore, strengths, improvements, goals } = req.body;
    const overall = ((technicalScore||0)+(communicationScore||0)+(teamworkScore||0)+(leadershipScore||0))/4;
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO PerformanceReview (id,employeeId,reviewerId,period,overallRating,technicalScore,communicationScore,teamworkScore,leadershipScore,strengths,improvements,goals) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      id, employeeId, req.user.id, period, Math.round(overall*10)/10,
      technicalScore||0, communicationScore||0, teamworkScore||0, leadershipScore||0,
      strengths||null, improvements||null, goals||null
    );
    res.json({ id, overallRating: overall });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/reviews/:id/submit', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE PerformanceReview SET status='submitted' WHERE id=?`, req.params.id);
  res.json({ ok: true });
});

// ── Shift Scheduling ──────────────────────────────────────────────────────────
router.get('/shifts', auth, async (req, res) => {
  await ensureTables(req.db);
  const { month } = req.query;
  const rows = await req.db.$queryRawUnsafe(
    `SELECT s.*, e.name as empName FROM ShiftSchedule s LEFT JOIN Employee e ON s.employeeId=e.id WHERE s.date LIKE ? ORDER BY s.date, s.startTime`,
    `${month||new Date().toISOString().substring(0,7)}%`
  );
  res.json(rows);
});

router.post('/shifts', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { employeeId, date, shiftType, startTime, endTime, notes } = req.body;
    const SHIFTS = { morning:{s:'07:00',e:'15:00'}, afternoon:{s:'15:00',e:'23:00'}, night:{s:'23:00',e:'07:00'}, fullday:{s:'08:00',e:'17:00'} };
    const shift = SHIFTS[shiftType] || {};
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT OR REPLACE INTO ShiftSchedule (id,employeeId,date,shiftType,startTime,endTime,notes) VALUES (?,?,?,?,?,?,?)`,
      id, employeeId, date, shiftType||'morning', startTime||shift.s||'09:00', endTime||shift.e||'18:00', notes||null
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/shifts/bulk', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const { employeeIds, dates, shiftType } = req.body;
    const SHIFTS = { morning:{s:'07:00',e:'15:00'}, afternoon:{s:'15:00',e:'23:00'}, night:{s:'23:00',e:'07:00'}, fullday:{s:'08:00',e:'17:00'} };
    const shift = SHIFTS[shiftType] || SHIFTS.fullday;
    let count = 0;
    for (const empId of employeeIds) {
      for (const date of dates) {
        await req.db.$executeRawUnsafe(
          `INSERT OR REPLACE INTO ShiftSchedule (id,employeeId,date,shiftType,startTime,endTime) VALUES (?,?,?,?,?,?)`,
          uuid(), empId, date, shiftType||'fullday', shift.s, shift.e
        );
        count++;
      }
    }
    res.json({ ok: true, count });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
