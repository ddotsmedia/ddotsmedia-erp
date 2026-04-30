const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  const {search} = req.query;
  const db = req.db;
  let rows;
  if (search) {
    rows = await db.$queryRawUnsafe(`SELECT * FROM Customer WHERE active=1 AND (name LIKE ? OR code LIKE ? OR phone LIKE ? OR email LIKE ?) ORDER BY name`, `%${search}%`,`%${search}%`,`%${search}%`,`%${search}%`);
  } else {
    rows = await db.$queryRawUnsafe(`SELECT * FROM Customer WHERE active=1 ORDER BY name`);
  }
  res.json(rows);
});
router.get('/top', auth, async (req,res) => {
  const rows = await req.db.$queryRawUnsafe(`SELECT c.name, c.code, SUM(i.total) as total FROM Invoice i JOIN Customer c ON i.customerId=c.id GROUP BY i.customerId ORDER BY total DESC LIMIT 5`);
  res.json(rows);
});
router.get('/:id/statement', auth, async (req,res) => {
  const db = req.db;
  const [customer] = await db.$queryRawUnsafe(`SELECT * FROM Customer WHERE id=?`,req.params.id);
  const invoices = await db.$queryRawUnsafe(`SELECT * FROM Invoice WHERE customerId=? ORDER BY date`,req.params.id);
  const payments = await db.$queryRawUnsafe(`SELECT * FROM Payment WHERE customerId=? ORDER BY date`,req.params.id);
  res.json({customer,invoices,payments});
});
router.get('/:id', auth, async (req,res) => {
  const [c] = await req.db.$queryRawUnsafe(`SELECT * FROM Customer WHERE id=?`,req.params.id);
  c?res.json(c):res.status(404).json({error:'Not found'});
});
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Customer`);
    const code = req.body.code || `CUST-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const {name,email,phone,mobile,address,city,trn,creditLimit,type,notes} = req.body;
    await db.$executeRawUnsafe(`INSERT INTO Customer (id,code,name,email,phone,mobile,address,city,trn,creditLimit,type,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      id,code,name,email||null,phone||null,mobile||null,address||null,city||null,trn||null,creditLimit||0,type||'individual',notes||null);
    const [row] = await db.$queryRawUnsafe(`SELECT * FROM Customer WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
router.put('/:id', auth, async (req,res) => {
  try {
    const db = req.db;
    const {name,email,phone,mobile,address,city,trn,creditLimit,type,notes} = req.body;
    await db.$executeRawUnsafe(`UPDATE Customer SET name=?,email=?,phone=?,mobile=?,address=?,city=?,trn=?,creditLimit=?,type=?,notes=?,updatedAt=datetime('now') WHERE id=?`,
      name,email||null,phone||null,mobile||null,address||null,city||null,trn||null,creditLimit||0,type||'individual',notes||null,req.params.id);
    const [row] = await db.$queryRawUnsafe(`SELECT * FROM Customer WHERE id=?`,req.params.id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
router.delete('/:id', auth, async (req,res) => {
  await req.db.$executeRawUnsafe(`UPDATE Customer SET active=0 WHERE id=?`,req.params.id);
  res.json({ok:true});
});
module.exports = router;
