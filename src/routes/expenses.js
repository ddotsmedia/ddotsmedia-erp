const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Expense ORDER BY date DESC LIMIT 200`));
});
router.post('/', auth, async (req,res) => {
  try {
    const id = uuid();
    const {category,description,amount,vatAmount,date,payMethod,reference,notes} = req.body;
    await req.db.$executeRawUnsafe(`INSERT INTO Expense (id,category,description,amount,vatAmount,date,payMethod,reference,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
      id,category,description,amount||0,vatAmount||0,date||new Date().toISOString(),payMethod||'cash',reference||null,notes||null);
    const [row] = await req.db.$queryRawUnsafe(`SELECT * FROM Expense WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;
