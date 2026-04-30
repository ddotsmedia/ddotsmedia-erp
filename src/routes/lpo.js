const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');
router.get('/', auth, async (req,res) => { res.json(await req.db.$queryRawUnsafe(`SELECT * FROM LPO ORDER BY createdAt DESC`)); });
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM LPO`);
    const number = `LPO-${new Date().getFullYear()}-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const {supplier,deliveryDate,items,subtotal,vatAmount,total,notes} = req.body;
    await db.$executeRawUnsafe(`INSERT INTO LPO (id,number,supplier,deliveryDate,items,subtotal,vatAmount,total,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
      id,number,supplier,deliveryDate||null,JSON.stringify(items||[]),subtotal||0,vatAmount||0,total||0,notes||null);
    res.json({id,number});
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;
