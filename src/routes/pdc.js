const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  const {type,status} = req.query;
  const db = req.db;
  let q = `SELECT * FROM PDCCheque WHERE 1=1`;
  const args = [];
  if(type){q+=` AND type=?`;args.push(type);}
  if(status){q+=` AND status=?`;args.push(status);}
  q+=` ORDER BY chequeDate ASC`;
  res.json(await db.$queryRawUnsafe(q,...args));
});
router.post('/', auth, async (req,res) => {
  try {
    const id = uuid();
    const {type,party,chequeNo,bank,amount,chequeDate,notes} = req.body;
    await req.db.$executeRawUnsafe(`INSERT INTO PDCCheque (id,type,party,chequeNo,bank,amount,chequeDate,notes) VALUES (?,?,?,?,?,?,?,?)`,
      id,type,party,chequeNo,bank,amount,chequeDate,notes||null);
    const [row] = await req.db.$queryRawUnsafe(`SELECT * FROM PDCCheque WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
router.patch('/:id/status', auth, async (req,res) => {
  await req.db.$executeRawUnsafe(`UPDATE PDCCheque SET status=?,updatedAt=datetime('now') WHERE id=?`,req.body.status,req.params.id);
  res.json({ok:true});
});
module.exports = router;
