const router = require('express').Router();
const auth = require('../middleware/auth');

// ── CSV Export ────────────────────────────────────────────────────────────────
function toCSV(rows, columns) {
  if (!rows.length) return '';
  const header = columns.map(c => `"${c}"`).join(',');
  const lines = rows.map(row => columns.map(c => {
    const val = row[c] ?? '';
    return `"${String(val).replace(/"/g,'""')}"`;
  }).join(','));
  return [header, ...lines].join('\n');
}

router.get('/invoices', auth, async (req, res) => {
  const { from, to, format='csv' } = req.query;
  const db = req.db;
  const rows = await db.$queryRawUnsafe(
    `SELECT i.number, c.name as customer, i.date, i.dueDate, i.subtotal, i.vatAmount, i.total, i.paid, i.status
     FROM Invoice i LEFT JOIN Customer c ON i.customerId=c.id
     WHERE i.date>=? AND i.date<=? ORDER BY i.date DESC`,
    from||'2020-01-01', to||'2099-12-31'
  );
  const csv = toCSV(rows, ['number','customer','date','dueDate','subtotal','vatAmount','total','paid','status']);
  res.setHeader('Content-Type','text/csv');
  res.setHeader('Content-Disposition','attachment; filename="invoices.csv"');
  res.send(csv);
});

router.get('/customers', auth, async (req, res) => {
  const rows = await req.db.$queryRawUnsafe(`SELECT code, name, email, phone, city, trn, type, balance FROM Customer WHERE active=1 ORDER BY name`);
  const csv = toCSV(rows, ['code','name','email','phone','city','trn','type','balance']);
  res.setHeader('Content-Type','text/csv');
  res.setHeader('Content-Disposition','attachment; filename="customers.csv"');
  res.send(csv);
});

router.get('/employees', auth, async (req, res) => {
  const rows = await req.db.$queryRawUnsafe(`SELECT empNo, name, designation, department, nationality, basicSalary, housing, transport, joiningDate, visaExpiry, passportExpiry, emiratesExpiry FROM Employee WHERE active=1 ORDER BY name`);
  const csv = toCSV(rows, ['empNo','name','designation','department','nationality','basicSalary','housing','transport','joiningDate','visaExpiry','passportExpiry','emiratesExpiry']);
  res.setHeader('Content-Type','text/csv');
  res.setHeader('Content-Disposition','attachment; filename="employees.csv"');
  res.send(csv);
});

router.get('/products', auth, async (req, res) => {
  const rows = await req.db.$queryRawUnsafe(`SELECT code, name, category, unit, costPrice, sellPrice, vatRate, stock, minStock FROM Product WHERE active=1 ORDER BY name`);
  const csv = toCSV(rows, ['code','name','category','unit','costPrice','sellPrice','vatRate','stock','minStock']);
  res.setHeader('Content-Type','text/csv');
  res.setHeader('Content-Disposition','attachment; filename="products.csv"');
  res.send(csv);
});

router.get('/expenses', auth, async (req, res) => {
  const { from, to } = req.query;
  const rows = await req.db.$queryRawUnsafe(
    `SELECT date, category, description, amount, vatAmount, payMethod FROM Expense WHERE date>=? AND date<=? ORDER BY date DESC`,
    from||'2020-01-01', to||'2099-12-31'
  );
  const csv = toCSV(rows, ['date','category','description','amount','vatAmount','payMethod']);
  res.setHeader('Content-Type','text/csv');
  res.setHeader('Content-Disposition','attachment; filename="expenses.csv"');
  res.send(csv);
});

router.get('/salary/:month', auth, async (req, res) => {
  const rows = await req.db.$queryRawUnsafe(
    `SELECT e.empNo, e.name, s.month, s.basicSalary, s.housing, s.transport, s.otherAllow, s.otAmount, s.deductions, s.netSalary, s.status
     FROM Salary s LEFT JOIN Employee e ON s.employeeId=e.id WHERE s.month=? ORDER BY e.name`,
    req.params.month
  );
  const csv = toCSV(rows, ['empNo','name','month','basicSalary','housing','transport','otherAllow','otAmount','deductions','netSalary','status']);
  res.setHeader('Content-Type','text/csv');
  res.setHeader('Content-Disposition',`attachment; filename="salary_${req.params.month}.csv"`);
  res.send(csv);
});

module.exports = router;
