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
