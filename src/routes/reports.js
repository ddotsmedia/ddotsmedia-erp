const router = require('express').Router();
const auth = require('../middleware/auth');

// ── Sales Report ───────────────────────────────────────────────────────────────
router.get('/sales', auth, async (req, res) => {
  try {
    const db = req.db;
    const { from, to, groupBy = 'month' } = req.query;
    const f = from || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    const t = to   || new Date().toISOString().split('T')[0];

    const invoices = await db.$queryRawUnsafe(
      `SELECT i.*, c.name as customerName FROM Invoice i
       LEFT JOIN Customer c ON i.customerId=c.id
       WHERE i.date>=? AND i.date<=? AND i.status!='cancelled'
       ORDER BY i.date ASC`, f, t
    );

    // Group by month
    const grouped = {};
    for (const inv of invoices) {
      const key = inv.date.substring(0, 7);
      if (!grouped[key]) grouped[key] = { period: key, revenue: 0, vat: 0, invoices: 0, paid: 0 };
      grouped[key].revenue  += inv.subtotal || 0;
      grouped[key].vat      += inv.vatAmount || 0;
      grouped[key].invoices += 1;
      grouped[key].paid     += inv.paid || 0;
    }

    // Top customers
    const topCustomers = await db.$queryRawUnsafe(
      `SELECT c.name, c.code, SUM(i.total) as total, COUNT(i.id) as invoiceCount
       FROM Invoice i JOIN Customer c ON i.customerId=c.id
       WHERE i.date>=? AND i.date<=? AND i.status!='cancelled'
       GROUP BY i.customerId ORDER BY total DESC LIMIT 10`, f, t
    );

    const [totals] = await db.$queryRawUnsafe(
      `SELECT SUM(subtotal) as revenue, SUM(vatAmount) as vat, SUM(total) as gross,
       SUM(paid) as collected, COUNT(*) as count
       FROM Invoice WHERE date>=? AND date<=? AND status!='cancelled'`, f, t
    );

    res.json({
      period: { from: f, to: t },
      summary: totals,
      monthly: Object.values(grouped),
      topCustomers,
      invoices,
    });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Purchase Report ────────────────────────────────────────────────────────────
router.get('/purchases', auth, async (req, res) => {
  try {
    const db = req.db;
    const { from, to } = req.query;
    const f = from || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    const t = to   || new Date().toISOString().split('T')[0];

    const [totals] = await db.$queryRawUnsafe(
      `SELECT SUM(subtotal) as purchases, SUM(vatAmount) as vat, SUM(total) as gross, COUNT(*) as count
       FROM Bill WHERE date>=? AND date<=?`, f, t
    );

    const topSuppliers = await db.$queryRawUnsafe(
      `SELECT s.name, SUM(b.total) as total, COUNT(b.id) as billCount
       FROM Bill b JOIN Supplier s ON b.supplierId=s.id
       WHERE b.date>=? AND b.date<=?
       GROUP BY b.supplierId ORDER BY total DESC LIMIT 10`, f, t
    );

    const bills = await db.$queryRawUnsafe(
      `SELECT b.*, s.name as supplierName FROM Bill b
       LEFT JOIN Supplier s ON b.supplierId=s.id
       WHERE b.date>=? AND b.date<=? ORDER BY b.date DESC`, f, t
    );

    res.json({ period: { from: f, to: t }, summary: totals, topSuppliers, bills });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Stock Report ───────────────────────────────────────────────────────────────
router.get('/stock', auth, async (req, res) => {
  try {
    const db = req.db;
    const products = await db.$queryRawUnsafe(`SELECT * FROM Product WHERE active=1 ORDER BY name`);
    const [totals] = await db.$queryRawUnsafe(
      `SELECT SUM(stock*costPrice) as costValue, SUM(stock*sellPrice) as sellValue,
       COUNT(*) as total, SUM(CASE WHEN stock<=minStock THEN 1 ELSE 0 END) as lowStock
       FROM Product WHERE active=1`
    );
    const categories = await db.$queryRawUnsafe(
      `SELECT category, COUNT(*) as count, SUM(stock*costPrice) as value
       FROM Product WHERE active=1 GROUP BY category ORDER BY value DESC`
    );
    res.json({ products, totals, categories });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Employee Report ────────────────────────────────────────────────────────────
router.get('/employees', auth, async (req, res) => {
  try {
    const db = req.db;
    const employees = await db.$queryRawUnsafe(`SELECT * FROM Employee WHERE active=1 ORDER BY name`);
    const [payrollTotals] = await db.$queryRawUnsafe(
      `SELECT SUM(basicSalary) as basicTotal, SUM(housing) as housingTotal,
       SUM(transport) as transportTotal,
       SUM(basicSalary+housing+transport+otherAllowance) as totalPayroll
       FROM Employee WHERE active=1`
    );
    const byDept = await db.$queryRawUnsafe(
      `SELECT department, COUNT(*) as count, SUM(basicSalary+housing+transport+otherAllowance) as payroll
       FROM Employee WHERE active=1 GROUP BY department ORDER BY count DESC`
    );
    const byNationality = await db.$queryRawUnsafe(
      `SELECT nationality, COUNT(*) as count FROM Employee WHERE active=1
       GROUP BY nationality ORDER BY count DESC`
    );
    const today = new Date().toISOString();
    const in30 = new Date(); in30.setDate(in30.getDate()+30);
    const expiringDocs = await db.$queryRawUnsafe(
      `SELECT * FROM Employee WHERE active=1 AND (
        visaExpiry<=? OR passportExpiry<=? OR emiratesExpiry<=? OR labourExpiry<=?
      )`, in30.toISOString(), in30.toISOString(), in30.toISOString(), in30.toISOString()
    );
    res.json({ employees, payrollTotals, byDept, byNationality, expiringDocs });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Tax Report (VAT) ───────────────────────────────────────────────────────────
router.get('/tax', auth, async (req, res) => {
  try {
    const db = req.db;
    const { year = new Date().getFullYear() } = req.query;
    const quarters = [
      { label: 'Q1', from: `${year}-01-01`, to: `${year}-03-31` },
      { label: 'Q2', from: `${year}-04-01`, to: `${year}-06-30` },
      { label: 'Q3', from: `${year}-07-01`, to: `${year}-09-30` },
      { label: 'Q4', from: `${year}-10-01`, to: `${year}-12-31` },
    ];
    const result = [];
    for (const q of quarters) {
      const [sales] = await db.$queryRawUnsafe(
        `SELECT SUM(subtotal) as taxable, SUM(vatAmount) as vat FROM Invoice
         WHERE date>=? AND date<=? AND status!='cancelled'`, q.from, q.to
      );
      const [purch] = await db.$queryRawUnsafe(
        `SELECT SUM(subtotal) as taxable, SUM(vatAmount) as vat FROM Bill
         WHERE date>=? AND date<=?`, q.from, q.to
      );
      const [exp] = await db.$queryRawUnsafe(
        `SELECT SUM(vatAmount) as vat FROM Expense WHERE date>=? AND date<=?`, q.from, q.to
      );
      result.push({
        ...q,
        salesTaxable: sales?.taxable || 0,
        outputVAT:    sales?.vat || 0,
        purchTaxable: purch?.taxable || 0,
        inputVAT:     (purch?.vat || 0) + (exp?.vat || 0),
        netVAT:       (sales?.vat || 0) - (purch?.vat || 0) - (exp?.vat || 0),
      });
    }
    res.json({ year, quarters: result });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Quotation routes ──────────────────────────────────────────────────────────
router.get('/quotations', auth, async (req, res) => {
  const db = req.db;
  await ensureQuotationTable(db);
  const rows = await db.$queryRawUnsafe(
    `SELECT q.*, c.name as customerName FROM Quotation q
     LEFT JOIN Customer c ON q.customerId=c.id
     ORDER BY q.createdAt DESC`
  );
  res.json(rows.map(r => ({ ...r, customer: { name: r.customerName } })));
});

router.post('/quotations', auth, async (req, res) => {
  try {
    const db = req.db;
    await ensureQuotationTable(db);
    const { customerId, items, validDays = 30, notes, terms } = req.body;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Quotation`);
    const number = `QUO-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(5,'0')}`;
    let subtotal = 0, vatAmount = 0;
    const mappedItems = items.map(it => {
      const lt = it.qty * it.unitPrice, lv = lt * ((it.vatRate||5)/100);
      subtotal += lt; vatAmount += lv;
      return { ...it, vatAmount: lv, total: lt + lv };
    });
    const validUntil = new Date(); validUntil.setDate(validUntil.getDate() + validDays);
    const { v4: uuid } = require('uuid');
    const id = uuid();
    await db.$executeRawUnsafe(
      `INSERT INTO Quotation (id,number,customerId,subtotal,vatAmount,total,validUntil,notes,terms,status,items)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      id, number, customerId, subtotal, vatAmount, subtotal+vatAmount,
      validUntil.toISOString().split('T')[0], notes||null, terms||null, 'draft',
      JSON.stringify(mappedItems)
    );
    res.json({ id, number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.patch('/quotations/:id/status', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE Quotation SET status=? WHERE id=?`, req.body.status, req.params.id);
  res.json({ ok: true });
});

router.post('/quotations/:id/convert', auth, async (req, res) => {
  try {
    const db = req.db;
    const [q] = await db.$queryRawUnsafe(`SELECT * FROM Quotation WHERE id=?`, req.params.id);
    if (!q) return res.status(404).json({ error: 'Quotation not found' });
    const items = JSON.parse(q.items || '[]');
    const { v4: uuid } = require('uuid');
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Invoice`);
    const number = `INV-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(5,'0')}`;
    const id = uuid();
    await db.$executeRawUnsafe(
      `INSERT INTO Invoice (id,number,customerId,subtotal,vatAmount,total,status,notes)
       VALUES (?,?,?,?,?,?,?,?)`,
      id, number, q.customerId, q.subtotal, q.vatAmount, q.total, 'draft', `Converted from ${q.number}`
    );
    for (const it of items) {
      await db.$executeRawUnsafe(
        `INSERT INTO InvoiceItem (id,invoiceId,productId,description,qty,unitPrice,vatRate,vatAmount,total)
         VALUES (?,?,?,?,?,?,?,?,?)`,
        uuid(), id, it.productId||null, it.description, it.qty, it.unitPrice, it.vatRate||5, it.vatAmount, it.total
      );
    }
    await db.$executeRawUnsafe(`UPDATE Quotation SET status='accepted' WHERE id=?`, q.id);
    res.json({ invoiceId: id, invoiceNumber: number });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

async function ensureQuotationTable(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Quotation (
    id TEXT PRIMARY KEY, number TEXT UNIQUE, customerId TEXT NOT NULL,
    subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0,
    validUntil TEXT, notes TEXT, terms TEXT, status TEXT DEFAULT 'draft',
    items TEXT DEFAULT '[]', createdAt TEXT DEFAULT (datetime('now')),
    updatedAt TEXT DEFAULT (datetime('now'))
  )`);
}

module.exports = router;

// Profit by customer
router.get('/profit-by-customer', auth, async (req, res) => {
  try {
    const rows = await req.db.$queryRawUnsafe(`
      SELECT c.id, c.name, c.city,
        COUNT(i.id) as invoiceCount,
        COALESCE(SUM(i.total),0) as revenue,
        COALESCE(SUM(i.paid),0) as paid,
        COALESCE(SUM(i.total-i.paid),0) as outstanding
      FROM Customer c
      LEFT JOIN Invoice i ON i.customerId=c.id AND i.status!='cancelled'
      WHERE c.active=1
      GROUP BY c.id ORDER BY revenue DESC
    `);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});
