const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Expense ORDER BY date DESC LIMIT 200`));
});
router.post('/', auth, async (req,res) => {
  try {
    const id = uuid();
    const {category,description,amount,vatAmount,date,payMethod,reference,notes} = req.body;
    await req.db.$executeRawUnsafe(`INSERT INTO Expense (id,category,description,amount,vatAmount,date,payMethod,reference,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
      id,category,description,amount||0,vatAmount||0,date||new Date().toISOString(),payMethod||'cash',reference||null,notes||null);
    const [row] = await req.db.$queryRawUnsafe(`SELECT * FROM Expense WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;

const { v4: uuidv4 } = require('uuid');

async function ensureRecurring(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS RecurringExpense (
    id TEXT PRIMARY KEY, category TEXT, description TEXT NOT NULL,
    amount REAL DEFAULT 0, vatAmount REAL DEFAULT 0,
    frequency TEXT DEFAULT 'monthly', nextDate TEXT,
    payMethod TEXT DEFAULT 'bank', active INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

router.get('/recurring', auth, async (req, res) => {
  await ensureRecurring(req.db);
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM RecurringExpense WHERE active=1 ORDER BY nextDate`));
});

router.post('/recurring', auth, async (req, res) => {
  try {
    await ensureRecurring(req.db);
    const { category, description, amount, frequency, nextDate, payMethod } = req.body;
    const id = uuidv4();
    await req.db.$executeRawUnsafe(`INSERT INTO RecurringExpense (id,category,description,amount,frequency,nextDate,payMethod) VALUES (?,?,?,?,?,?,?)`,
      id, category||'General', description, amount||0, frequency||'monthly', nextDate||null, payMethod||'bank');
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/recurring/:id/generate', auth, async (req, res) => {
  try {
    await ensureRecurring(req.db);
    const [rec] = await req.db.$queryRawUnsafe(`SELECT * FROM RecurringExpense WHERE id=?`, req.params.id);
    if (!rec) return res.status(404).json({ error: 'Not found' });
    const today = new Date().toISOString().split('T')[0];
    await req.db.$executeRawUnsafe(`INSERT INTO Expense (id,category,description,amount,vatAmount,date,payMethod) VALUES (?,?,?,?,?,?,?)`,
      uuidv4(), rec.category, rec.description, rec.amount, rec.vatAmount||0, today, rec.payMethod||'bank');
    // Advance next date
    const next = new Date(rec.nextDate||today);
    if (rec.frequency==='weekly') next.setDate(next.getDate()+7);
    else if (rec.frequency==='monthly') next.setMonth(next.getMonth()+1);
    else if (rec.frequency==='quarterly') next.setMonth(next.getMonth()+3);
    else if (rec.frequency==='yearly') next.setFullYear(next.getFullYear()+1);
    await req.db.$executeRawUnsafe(`UPDATE RecurringExpense SET nextDate=? WHERE id=?`, next.toISOString().split('T')[0], rec.id);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});
