const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');
router.get('/', auth, async (req,res) => {
  res.json(await req.db.$queryRawUnsafe(`SELECT b.*, s.name as supplierName FROM Bill b LEFT JOIN Supplier s ON b.supplierId=s.id ORDER BY b.createdAt DESC`));
});
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const {supplierId,items,dueDate,notes} = req.body;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Bill`);
    const number = `BILL-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(5,'0')}`;
    let subtotal=0,vatAmount=0;
    const mapped = items.map(it=>{const t=it.qty*it.unitPrice,v=t*((it.vatRate||5)/100);subtotal+=t;vatAmount+=v;return {...it,id:uuid(),vatAmount:v,total:t+v};});
    const id = uuid();
    await db.$executeRawUnsafe(`INSERT INTO Bill (id,number,supplierId,dueDate,subtotal,vatAmount,total,notes) VALUES (?,?,?,?,?,?,?,?)`,
      id,number,supplierId,dueDate||null,subtotal,vatAmount,subtotal+vatAmount,notes||null);
    for(const it of mapped){
      await db.$executeRawUnsafe(`INSERT INTO BillItem (id,billId,productId,description,qty,unitPrice,vatRate,vatAmount,total) VALUES (?,?,?,?,?,?,?,?,?)`,
        it.id,id,it.productId||null,it.description,it.qty,it.unitPrice,it.vatRate||5,it.vatAmount,it.total);
    }
    res.json({id,number});
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;
