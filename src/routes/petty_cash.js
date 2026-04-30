const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  const rows = await req.db.$queryRawUnsafe(`SELECT * FROM PettyCash ORDER BY date DESC LIMIT 200`);
  const balance = rows.reduce((s,r)=>s+(r.type==='receipt'?r.amount:-r.amount),0);
  res.json({rows,balance});
});
router.post('/', auth, async (req,res) => {
  try {
    const id = uuid();
    const {type,description,amount,category,date,approvedBy} = req.body;
    await req.db.$executeRawUnsafe(`INSERT INTO PettyCash (id,type,description,amount,category,date,approvedBy) VALUES (?,?,?,?,?,?,?)`,
      id,type,description,amount||0,category||null,date||new Date().toISOString(),approvedBy||null);
    res.json({id});
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;
