const router = require('express').Router();
const auth = require('../middleware/auth');
router.get('/', auth, async (req,res) => {
  res.json(await req.db.$queryRawUnsafe(`SELECT * FROM Payment ORDER BY date DESC LIMIT 100`));
});
module.exports = router;
