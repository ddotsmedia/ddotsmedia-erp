const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

// ── Chart of Accounts ─────────────────────────────────────────────────────────
router.get('/chart', auth, async (req, res) => {
  const db = req.db;
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ChartOfAccounts (
    id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
    type TEXT NOT NULL, subtype TEXT, balance REAL DEFAULT 0,
    description TEXT, active INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  const rows = await db.$queryRawUnsafe(`SELECT * FROM ChartOfAccounts WHERE active=1 ORDER BY code`);
  res.json(rows);
});

router.post('/chart', auth, async (req, res) => {
  try {
    const db = req.db;
    await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS ChartOfAccounts (
      id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
      type TEXT NOT NULL, subtype TEXT, balance REAL DEFAULT 0,
      description TEXT, active INTEGER DEFAULT 1,
      createdAt TEXT DEFAULT (datetime('now'))
    )`);
    const { code, name, type, subtype, description } = req.body;
    const id = uuid();
    await db.$executeRawUnsafe(
      `INSERT INTO ChartOfAccounts (id,code,name,type,subtype,description) VALUES (?,?,?,?,?,?)`,
      id, code, name, type, subtype||null, description||null
    );
    res.json({ id, code, name, type });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Journal Entries ───────────────────────────────────────────────────────────
router.get('/journal', auth, async (req, res) => {
  const db = req.db;
  await ensureJournalTable(db);
  const { from, to } = req.query;
  let q = `SELECT * FROM JournalEntry WHERE 1=1`;
  const args = [];
  if (from) { q += ` AND date >= ?`; args.push(from); }
  if (to)   { q += ` AND date <= ?`; args.push(to); }
  q += ` ORDER BY date DESC, createdAt DESC LIMIT 200`;
  const entries = await db.$queryRawUnsafe(q, ...args);
  const result = [];
  for (const e of entries) {
    const lines = await db.$queryRawUnsafe(`SELECT * FROM JournalLine WHERE entryId=?`, e.id);
    result.push({ ...e, lines });
  }
  res.json(result);
});

router.post('/journal', auth, async (req, res) => {
  try {
    const db = req.db;
    await ensureJournalTable(db);
    const { date, reference, description, lines } = req.body;
    // Validate balanced entry
    const totalDebit  = lines.reduce((s, l) => s + (l.debit  || 0), 0);
    const totalCredit = lines.reduce((s, l) => s + (l.credit || 0), 0);
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return res.status(400).json({ error: `Entry not balanced. Debit: ${totalDebit.toFixed(2)}, Credit: ${totalCredit.toFixed(2)}` });
    }
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM JournalEntry`);
    const number = `JE-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(5,'0')}`;
    const id = uuid();
    await db.$executeRawUnsafe(
      `INSERT INTO JournalEntry (id,number,date,reference,description,totalDebit,totalCredit,status) VALUES (?,?,?,?,?,?,?,?)`,
      id, number, date||new Date().toISOString().split('T')[0], reference||null, description||null, totalDebit, totalCredit, 'posted'
    );
    for (const line of lines) {
      await db.$executeRawUnsafe(
        `INSERT INTO JournalLine (id,entryId,accountCode,accountName,description,debit,credit) VALUES (?,?,?,?,?,?,?)`,
        uuid(), id, line.accountCode, line.accountName||'', line.description||'', line.debit||0, line.credit||0
      );
    }
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Bank Reconciliation ───────────────────────────────────────────────────────
router.get('/bank-recon', auth, async (req, res) => {
  const db = req.db;
  await ensureBankTable(db);
  const rows = await db.$queryRawUnsafe(`SELECT * FROM BankTransaction ORDER BY date DESC LIMIT 300`);
  const [bal] = await db.$queryRawUnsafe(`SELECT SUM(CASE WHEN type='credit' THEN amount ELSE -amount END) as bal FROM BankTransaction WHERE reconciled=1`);
  res.json({ transactions: rows, reconciledBalance: bal?.bal || 0 });
});

router.post('/bank-recon', auth, async (req, res) => {
  try {
    const db = req.db;
    await ensureBankTable(db);
    const { date, description, amount, type, reference } = req.body;
    const id = uuid();
    await db.$executeRawUnsafe(
      `INSERT INTO BankTransaction (id,date,description,amount,type,reference) VALUES (?,?,?,?,?,?)`,
      id, date||new Date().toISOString().split('T')[0], description, amount, type||'debit', reference||null
    );
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/bank-recon/:id/reconcile', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE BankTransaction SET reconciled=1,reconciledAt=datetime('now') WHERE id=?`, req.params.id);
  res.json({ ok: true });
});

// ── Profit & Loss ─────────────────────────────────────────────────────────────
router.get('/profit-loss', auth, async (req, res) => {
  try {
    const db = req.db;
    const { from, to } = req.query;
    const f = from || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    const t = to   || new Date().toISOString().split('T')[0];

    const [revenue]  = await db.$queryRawUnsafe(`SELECT SUM(subtotal) as v FROM Invoice WHERE status!='cancelled' AND date>=? AND date<=?`, f, t);
    const [vatOut]   = await db.$queryRawUnsafe(`SELECT SUM(vatAmount) as v FROM Invoice WHERE status!='cancelled' AND date>=? AND date<=?`, f, t);
    const [expenses] = await db.$queryRawUnsafe(`SELECT SUM(amount) as v FROM Expense WHERE date>=? AND date<=?`, f, t);
    const [vatIn]    = await db.$queryRawUnsafe(`SELECT SUM(vatAmount) as v FROM Expense WHERE date>=? AND date<=?`, f, t);
    const [cogs]     = await db.$queryRawUnsafe(`SELECT SUM(subtotal) as v FROM Bill WHERE date>=? AND date<=?`, f, t);
    const [salaries] = await db.$queryRawUnsafe(`SELECT SUM(netSalary) as v FROM Salary WHERE month>=? AND month<=? AND status='approved'`,
      f.substring(0,7), t.substring(0,7));

    // Expense by category
    const expByCategory = await db.$queryRawUnsafe(
      `SELECT category, SUM(amount) as total FROM Expense WHERE date>=? AND date<=? GROUP BY category ORDER BY total DESC`, f, t
    );

    const rev = revenue?.v || 0;
    const exp = expenses?.v || 0;
    const costOfGoods = cogs?.v || 0;
    const salaryTotal = salaries?.v || 0;
    const grossProfit = rev - costOfGoods;
    const netProfit = grossProfit - exp - salaryTotal;

    res.json({
      period: { from: f, to: t },
      revenue: rev,
      costOfGoods,
      grossProfit,
      grossMargin: rev > 0 ? ((grossProfit / rev) * 100).toFixed(1) : 0,
      expenses: exp,
      salaries: salaryTotal,
      netProfit,
      netMargin: rev > 0 ? ((netProfit / rev) * 100).toFixed(1) : 0,
      vatCollected: vatOut?.v || 0,
      vatPaid: vatIn?.v || 0,
      expenseByCategory: expByCategory,
    });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Balance Sheet ─────────────────────────────────────────────────────────────
router.get('/balance-sheet', auth, async (req, res) => {
  try {
    const db = req.db;
    const asOf = req.query.date || new Date().toISOString().split('T')[0];

    const [receivables] = await db.$queryRawUnsafe(`SELECT SUM(total-paid) as v FROM Invoice WHERE status NOT IN ('cancelled','paid') AND date<=?`, asOf);
    const [payables]    = await db.$queryRawUnsafe(`SELECT SUM(total-paid) as v FROM Bill WHERE status NOT IN ('cancelled','paid') AND date<=?`, asOf);
    const [revenue]     = await db.$queryRawUnsafe(`SELECT SUM(total) as v FROM Invoice WHERE status!='cancelled' AND date<=?`, asOf);
    const [expenses]    = await db.$queryRawUnsafe(`SELECT SUM(amount) as v FROM Expense WHERE date<=?`, asOf);
    const [pdcRec]      = await db.$queryRawUnsafe(`SELECT SUM(amount) as v FROM PDCCheque WHERE type='receivable' AND status='pending' AND chequeDate<=?`, asOf);
    const [pdcPay]      = await db.$queryRawUnsafe(`SELECT SUM(amount) as v FROM PDCCheque WHERE type='payable' AND status='pending' AND chequeDate<=?`, asOf);
    const [pettyCash]   = await db.$queryRawUnsafe(`SELECT SUM(CASE WHEN type='receipt' THEN amount ELSE -amount END) as v FROM PettyCash WHERE date<=?`, asOf);
    const [stockVal]    = await db.$queryRawUnsafe(`SELECT SUM(stock*costPrice) as v FROM Product WHERE active=1`);

    const totalAssets = (receivables?.v||0) + (pdcRec?.v||0) + (pettyCash?.v||0) + (stockVal?.v||0);
    const totalLiab   = (payables?.v||0) + (pdcPay?.v||0);
    const equity      = (revenue?.v||0) - (expenses?.v||0) - totalLiab;

    res.json({
      asOf,
      assets: {
        accountsReceivable: receivables?.v || 0,
        pdcReceivable: pdcRec?.v || 0,
        pettyCash: pettyCash?.v || 0,
        inventory: stockVal?.v || 0,
        total: totalAssets,
      },
      liabilities: {
        accountsPayable: payables?.v || 0,
        pdcPayable: pdcPay?.v || 0,
        total: totalLiab,
      },
      equity: { retainedEarnings: equity, total: equity },
    });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Cash Flow Summary ─────────────────────────────────────────────────────────
router.get('/cash-flow', auth, async (req, res) => {
  try {
    const db = req.db;
    const { from, to } = req.query;
    const f = from || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    const t = to   || new Date().toISOString().split('T')[0];

    const [received]  = await db.$queryRawUnsafe(`SELECT SUM(amount) as v FROM Payment WHERE date>=? AND date<=?`, f, t);
    const [expenses]  = await db.$queryRawUnsafe(`SELECT SUM(amount) as v FROM Expense WHERE date>=? AND date<=?`, f, t);
    const [salaries]  = await db.$queryRawUnsafe(`SELECT SUM(netSalary) as v FROM Salary WHERE month>=? AND month<=? AND status='approved'`,
      f.substring(0,7), t.substring(0,7));
    const [pettyIn]   = await db.$queryRawUnsafe(`SELECT SUM(amount) as v FROM PettyCash WHERE type='receipt' AND date>=? AND date<=?`, f, t);
    const [pettyOut]  = await db.$queryRawUnsafe(`SELECT SUM(amount) as v FROM PettyCash WHERE type='payment' AND date>=? AND date<=?`, f, t);

    const inflow  = (received?.v||0) + (pettyIn?.v||0);
    const outflow = (expenses?.v||0) + (salaries?.v||0) + (pettyOut?.v||0);

    res.json({
      period: { from: f, to: t },
      inflow: { payments: received?.v||0, pettyReceipts: pettyIn?.v||0, total: inflow },
      outflow: { expenses: expenses?.v||0, salaries: salaries?.v||0, pettyPayments: pettyOut?.v||0, total: outflow },
      netCashFlow: inflow - outflow,
    });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Aging Report ──────────────────────────────────────────────────────────────
router.get('/aging', auth, async (req, res) => {
  try {
    const db = req.db;
    const invoices = await db.$queryRawUnsafe(
      `SELECT i.*, c.name as customerName FROM Invoice i
       LEFT JOIN Customer c ON i.customerId=c.id
       WHERE i.status NOT IN ('paid','cancelled') ORDER BY i.dueDate ASC`
    );
    const today = new Date();
    const buckets = { current:[], days30:[], days60:[], days90:[], over90:[] };
    for (const inv of invoices) {
      const outstanding = (inv.total||0) - (inv.paid||0);
      if (outstanding <= 0) continue;
      const due = inv.dueDate ? new Date(inv.dueDate) : new Date(inv.date);
      const days = Math.floor((today - due) / 86400000);
      const item = { ...inv, outstanding, daysOverdue: Math.max(0, days) };
      if (days <= 0)       buckets.current.push(item);
      else if (days <= 30) buckets.days30.push(item);
      else if (days <= 60) buckets.days60.push(item);
      else if (days <= 90) buckets.days90.push(item);
      else                 buckets.over90.push(item);
    }
    const sum = arr => arr.reduce((s, i) => s + i.outstanding, 0);
    res.json({
      buckets,
      totals: {
        current: sum(buckets.current), days30: sum(buckets.days30),
        days60: sum(buckets.days60), days90: sum(buckets.days90),
        over90: sum(buckets.over90),
        grand: sum([...buckets.current,...buckets.days30,...buckets.days60,...buckets.days90,...buckets.over90])
      }
    });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Budget vs Actual ──────────────────────────────────────────────────────────
router.get('/budget', auth, async (req, res) => {
  const db = req.db;
  await ensureBudgetTable(db);
  const { year } = req.query;
  const y = year || new Date().getFullYear();
  const rows = await db.$queryRawUnsafe(`SELECT * FROM Budget WHERE year=? ORDER BY category`, y);
  // Attach actuals
  const result = [];
  for (const b of rows) {
    const [actual] = await db.$queryRawUnsafe(
      `SELECT SUM(amount) as v FROM Expense WHERE category=? AND date LIKE ?`, b.category, `${y}%`
    );
    result.push({ ...b, actual: actual?.v||0, variance: b.budgetAmount - (actual?.v||0) });
  }
  res.json(result);
});

router.post('/budget', auth, async (req, res) => {
  try {
    const db = req.db;
    await ensureBudgetTable(db);
    const { category, budgetAmount, year, notes } = req.body;
    const y = year || new Date().getFullYear();
    const existing = await db.$queryRawUnsafe(`SELECT id FROM Budget WHERE category=? AND year=?`, category, y);
    if (existing.length) {
      await db.$executeRawUnsafe(`UPDATE Budget SET budgetAmount=?,notes=? WHERE category=? AND year=?`, budgetAmount, notes||null, category, y);
    } else {
      await db.$executeRawUnsafe(`INSERT INTO Budget (id,category,budgetAmount,year,notes) VALUES (?,?,?,?,?)`, uuid(), category, budgetAmount, y, notes||null);
    }
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Helpers ───────────────────────────────────────────────────────────────────
async function ensureJournalTable(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS JournalEntry (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, date TEXT, reference TEXT,
    description TEXT, totalDebit REAL DEFAULT 0, totalCredit REAL DEFAULT 0,
    status TEXT DEFAULT 'posted', createdAt TEXT DEFAULT (datetime('now'))
  )`);
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS JournalLine (
    id TEXT PRIMARY KEY, entryId TEXT, accountCode TEXT, accountName TEXT,
    description TEXT, debit REAL DEFAULT 0, credit REAL DEFAULT 0
  )`);
}

async function ensureBankTable(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS BankTransaction (
    id TEXT PRIMARY KEY, date TEXT, description TEXT NOT NULL,
    amount REAL NOT NULL, type TEXT DEFAULT 'debit', reference TEXT,
    reconciled INTEGER DEFAULT 0, reconciledAt TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

async function ensureBudgetTable(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Budget (
    id TEXT PRIMARY KEY, category TEXT NOT NULL, budgetAmount REAL DEFAULT 0,
    year INTEGER NOT NULL, notes TEXT, createdAt TEXT DEFAULT (datetime('now')),
    UNIQUE(category, year)
  )`);
}

module.exports = router;
