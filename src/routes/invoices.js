const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/stats', auth, async (req,res) => {
  const db = req.db;
  const [agg] = await db.$queryRawUnsafe(`SELECT SUM(total) as rev, SUM(paid) as paid FROM Invoice WHERE status!='cancelled'`);
  const [ov] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Invoice WHERE status='overdue'`);
  const [pd] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Invoice WHERE status='paid'`);
  res.json({totalRevenue:agg?.rev||0,outstanding:(agg?.rev||0)-(agg?.paid||0),overdueCount:ov?.n||0,paidCount:pd?.n||0});
});
router.get('/', auth, async (req,res) => {
  const {status} = req.query;
  const db = req.db;
  const rows = status
    ? await db.$queryRawUnsafe(`SELECT i.*, c.name as customerName FROM Invoice i LEFT JOIN Customer c ON i.customerId=c.id WHERE i.status=? ORDER BY i.createdAt DESC`, status)
    : await db.$queryRawUnsafe(`SELECT i.*, c.name as customerName FROM Invoice i LEFT JOIN Customer c ON i.customerId=c.id ORDER BY i.createdAt DESC`);
  res.json(rows.map(r=>({...r,customer:{name:r.customerName,code:r.customerCode}})));
});
router.get('/:id', auth, async (req,res) => {
  const db = req.db;
  const [inv] = await db.$queryRawUnsafe(`SELECT * FROM Invoice WHERE id=?`,req.params.id);
  if(!inv) return res.status(404).json({error:'Not found'});
  const items = await db.$queryRawUnsafe(`SELECT * FROM InvoiceItem WHERE invoiceId=?`,req.params.id);
  const payments = await db.$queryRawUnsafe(`SELECT * FROM Payment WHERE invoiceId=?`,req.params.id);
  const [customer] = await db.$queryRawUnsafe(`SELECT * FROM Customer WHERE id=?`,inv.customerId);
  res.json({...inv,items,payments,customer});
});
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const {customerId,items,dueDate,notes} = req.body;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Invoice`);
    const number = `INV-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(5,'0')}`;
    let subtotal=0,vatAmount=0;
    const mappedItems = items.map(it=>{
      const lt=it.qty*it.unitPrice, lv=lt*((it.vatRate||5)/100);
      subtotal+=lt; vatAmount+=lv;
      return {...it,id:uuid(),vatAmount:lv,total:lt+lv};
    });
    const total = subtotal+vatAmount;
    const id = uuid();
    await db.$executeRawUnsafe(`INSERT INTO Invoice (id,number,customerId,dueDate,subtotal,vatAmount,total,status,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
      id,number,customerId,dueDate||null,subtotal,vatAmount,total,'draft',notes||null);
    for(const it of mappedItems){
      await db.$executeRawUnsafe(`INSERT INTO InvoiceItem (id,invoiceId,productId,description,qty,unitPrice,vatRate,vatAmount,total) VALUES (?,?,?,?,?,?,?,?,?)`,
        it.id,id,it.productId||null,it.description,it.qty,it.unitPrice,it.vatRate||5,it.vatAmount,it.total);
    }
    const [row] = await db.$queryRawUnsafe(`SELECT * FROM Invoice WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
router.patch('/:id/status', auth, async (req,res) => {
  await req.db.$executeRawUnsafe(`UPDATE Invoice SET status=? WHERE id=?`,req.body.status,req.params.id);
  const [row] = await req.db.$queryRawUnsafe(`SELECT * FROM Invoice WHERE id=?`,req.params.id);
  res.json(row);
});
router.post('/:id/payment', auth, async (req,res) => {
  try {
    const db = req.db;
    const {amount,method,reference,date,notes} = req.body;
    const [inv] = await db.$queryRawUnsafe(`SELECT * FROM Invoice WHERE id=?`,req.params.id);
    const newPaid = (inv.paid||0)+parseFloat(amount);
    const status = newPaid >= inv.total ? 'paid' : 'partial';
    const pid = uuid();
    await db.$executeRawUnsafe(`INSERT INTO Payment (id,invoiceId,customerId,amount,method,reference,date,notes) VALUES (?,?,?,?,?,?,?,?)`,
      pid,inv.id,inv.customerId,parseFloat(amount),method||'bank',reference||null,date||new Date().toISOString(),notes||null);
    await db.$executeRawUnsafe(`UPDATE Invoice SET paid=?,status=? WHERE id=?`,newPaid,status,inv.id);
    res.json({ok:true,newPaid,status});
  } catch(e){res.status(400).json({error:e.message});}
});
router.post('/check-overdue', auth, async (req,res) => {
  const now = new Date().toISOString();
  const r = await req.db.$executeRawUnsafe(`UPDATE Invoice SET status='overdue' WHERE dueDate < ? AND status IN ('sent','partial')`,now);
  res.json({ok:true});
});
module.exports = router;

// ── Recurring Invoices ─────────────────────────────────────────────────────────
async function ensureRecurringInvoice(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS RecurringInvoice (
    id TEXT PRIMARY KEY, customerId TEXT NOT NULL, description TEXT,
    frequency TEXT DEFAULT 'monthly', nextDate TEXT,
    paymentDays INTEGER DEFAULT 30, items TEXT DEFAULT '[]',
    subtotal REAL DEFAULT 0, vatAmount REAL DEFAULT 0, total REAL DEFAULT 0,
    active INTEGER DEFAULT 1, createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

router.get('/recurring', auth, async (req, res) => {
  await ensureRecurringInvoice(req.db);
  const rows = await req.db.$queryRawUnsafe(`SELECT r.*, c.name as customerName FROM RecurringInvoice r LEFT JOIN Customer c ON r.customerId=c.id ORDER BY r.nextDate`);
  res.json(rows);
});

router.post('/recurring', auth, async (req, res) => {
  try {
    await ensureRecurringInvoice(req.db);
    const { v4: uuid } = require('uuid');
    const { customerId, frequency, nextDate, paymentDays, items } = req.body;
    const itemList = items || [];
    const subtotal = itemList.reduce((s,i) => s + (i.qty||0)*(i.unitPrice||0), 0);
    const vatAmount = itemList.reduce((s,i) => s + (i.qty||0)*(i.unitPrice||0)*(i.vatRate||5)/100, 0);
    const total = subtotal + vatAmount;
    const description = itemList.map(i=>i.description).join(', ');
    const id = uuid();
    await req.db.$executeRawUnsafe(`INSERT INTO RecurringInvoice (id,customerId,description,frequency,nextDate,paymentDays,items,subtotal,vatAmount,total) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      id, customerId, description, frequency||'monthly', nextDate||null, paymentDays||30, JSON.stringify(itemList), subtotal, vatAmount, total);
    res.json({ id });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/recurring/:id/generate', auth, async (req, res) => {
  try {
    const db = req.db;
    await ensureRecurringInvoice(db);
    const { v4: uuid } = require('uuid');
    const [rec] = await db.$queryRawUnsafe(`SELECT * FROM RecurringInvoice WHERE id=?`, req.params.id);
    if (!rec) return res.status(404).json({ error: 'Not found' });
    const items = JSON.parse(rec.items || '[]');
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Invoice`);
    const number = `INV-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(5,'0')}`;
    const today = new Date().toISOString().split('T')[0];
    const due = new Date(); due.setDate(due.getDate() + (rec.paymentDays||30));
    const id = uuid();
    await db.$executeRawUnsafe(`INSERT INTO Invoice (id,number,customerId,date,dueDate,subtotal,vatAmount,total,paid,status,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      id, number, rec.customerId, today, due.toISOString().split('T')[0], rec.subtotal, rec.vatAmount, rec.total, 0, 'draft', `Recurring invoice - ${rec.frequency}`);
    for (const it of items) {
      await db.$executeRawUnsafe(`INSERT INTO InvoiceItem (id,invoiceId,description,qty,unitPrice,vatRate,vatAmount,total) VALUES (?,?,?,?,?,?,?,?)`,
        uuid(), id, it.description, it.qty||1, it.unitPrice||0, it.vatRate||5, (it.qty||1)*(it.unitPrice||0)*(it.vatRate||5)/100, (it.qty||1)*(it.unitPrice||0)*(1+(it.vatRate||5)/100));
    }
    // Advance next date
    const next = new Date(rec.nextDate || today);
    if (rec.frequency==='weekly') next.setDate(next.getDate()+7);
    else if (rec.frequency==='monthly') next.setMonth(next.getMonth()+1);
    else if (rec.frequency==='quarterly') next.setMonth(next.getMonth()+3);
    else next.setFullYear(next.getFullYear()+1);
    await db.$executeRawUnsafe(`UPDATE RecurringInvoice SET nextDate=? WHERE id=?`, next.toISOString().split('T')[0], rec.id);
    res.json({ id, number });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.patch('/recurring/:id', auth, async (req, res) => {
  await req.db.$executeRawUnsafe(`UPDATE RecurringInvoice SET active=? WHERE id=?`, req.body.active, req.params.id);
  res.json({ ok: true });
});
