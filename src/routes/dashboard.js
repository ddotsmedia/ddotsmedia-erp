const router = require('express').Router();
const auth = require('../middleware/auth');

router.get('/summary', auth, async (req, res) => {
  try {
    const db = req.db;
    const [customers,suppliers,products,invoices,employees,expenses,pdcCount] = await Promise.all([
      db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Customer WHERE active=1`),
      db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Supplier WHERE active=1`),
      db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Product WHERE active=1`),
      db.$queryRawUnsafe(`SELECT SUM(total) as rev, SUM(paid) as paid FROM Invoice WHERE status != 'cancelled'`),
      db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Employee WHERE active=1`),
      db.$queryRawUnsafe(`SELECT SUM(amount) as amt FROM Expense WHERE date >= date('now','start of month')`),
      db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM PDCCheque WHERE status='pending'`),
    ]);
    const in30 = new Date(); in30.setDate(in30.getDate()+30);
    const in30str = in30.toISOString();
    const expiringDocs = await db.$queryRawUnsafe(
      `SELECT COUNT(*) as n FROM Employee WHERE active=1 AND (visaExpiry <= ? OR passportExpiry <= ? OR emiratesExpiry <= ?)`,
      in30str, in30str, in30str
    );
    const recentInvoices = await db.$queryRawUnsafe(
      `SELECT i.*, c.name as customerName FROM Invoice i LEFT JOIN Customer c ON i.customerId=c.id ORDER BY i.createdAt DESC LIMIT 5`
    );
    const rev = invoices[0]?.rev||0;
    const paidAmt = invoices[0]?.paid||0;
    res.json({
      customers: customers[0]?.n||0, suppliers: suppliers[0]?.n||0, products: products[0]?.n||0,
      totalRevenue: rev, totalReceived: paidAmt, outstanding: rev-paidAmt,
      employees: employees[0]?.n||0, monthlyExpenses: expenses[0]?.amt||0,
      pendingPDC: pdcCount[0]?.n||0, expiringDocs: expiringDocs[0]?.n||0,
      recentInvoices: recentInvoices.map(i=>({...i, customer:{name:i.customerName}})),
    });
  } catch(e){res.status(500).json({error:e.message});}
});
module.exports = router;
