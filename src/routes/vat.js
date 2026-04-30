const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM VATReturn ORDER BY fromDate DESC`));
});
router.post('/calculate', auth, async (req,res) => {
  const {from,to} = req.body;
  const db = req.db;
  const [inv] = await db.$queryRawUnsafe(`SELECT SUM(vatAmount) as v FROM Invoice WHERE date>=? AND date<=? AND status!='cancelled'`,from,to);
  const [bill] = await db.$queryRawUnsafe(`SELECT SUM(vatAmount) as v FROM Bill WHERE date>=? AND date<=?`,from,to);
  const salesVAT = inv?.v||0, purchaseVAT = bill?.v||0;
  res.json({salesVAT,purchaseVAT,netVAT:salesVAT-purchaseVAT});
});
router.post('/', auth, async (req,res) => {
  try {
    const id = uuid();
    const {period,fromDate,toDate,salesVAT,purchaseVAT,netVAT,notes} = req.body;
    await req.db.$executeRawUnsafe(`INSERT INTO VATReturn (id,period,fromDate,toDate,salesVAT,purchaseVAT,netVAT,notes) VALUES (?,?,?,?,?,?,?,?)`,
      id,period,fromDate,toDate,salesVAT||0,purchaseVAT||0,netVAT||0,notes||null);
    res.json({id,period});
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;
