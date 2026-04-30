const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Supplier WHERE active=1 ORDER BY name`));
});
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Supplier`);
    const code = `SUPP-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const {name,email,phone,address,city,trn} = req.body;
    await db.$executeRawUnsafe(`INSERT INTO Supplier (id,code,name,email,phone,address,city,trn) VALUES (?,?,?,?,?,?,?,?)`,
      id,code,name,email||null,phone||null,address||null,city||null,trn||null);
    const [row] = await db.$queryRawUnsafe(`SELECT * FROM Supplier WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;
