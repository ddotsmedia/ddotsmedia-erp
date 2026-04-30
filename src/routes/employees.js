const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/', auth, async (req,res) => {
  const {search} = req.query;
  const db = req.db;
  const rows = search
    ? await db.$queryRawUnsafe(`SELECT * FROM Employee WHERE active=1 AND (name LIKE ? OR empNo LIKE ? OR designation LIKE ?) ORDER BY name`,`%${search}%`,`%${search}%`,`%${search}%`)
    : await db.$queryRawUnsafe(`SELECT * FROM Employee WHERE active=1 ORDER BY name`);
  res.json(rows);
});
router.get('/:id', auth, async (req,res) => {
  const db = req.db;
  const [e] = await db.$queryRawUnsafe(`SELECT * FROM Employee WHERE id=?`,req.params.id);
  if(!e) return res.status(404).json({error:'Not found'});
  const salaries = await db.$queryRawUnsafe(`SELECT * FROM Salary WHERE employeeId=? ORDER BY month DESC LIMIT 12`,req.params.id);
  res.json({...e,salaries});
});
router.post('/', auth, async (req,res) => {
  try {
    const db = req.db;
    const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Employee`);
    const empNo = req.body.empNo || `EMP-${String((cnt.n||0)+1).padStart(4,'0')}`;
    const id = uuid();
    const f = req.body;
    await db.$executeRawUnsafe(`INSERT INTO Employee (id,empNo,name,email,phone,designation,department,nationality,passportNo,passportExpiry,emiratesId,emiratesExpiry,visaNo,visaExpiry,labourCard,labourExpiry,basicSalary,housing,transport,otherAllowance,joiningDate,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      id,empNo,f.name,f.email||null,f.phone||null,f.designation||null,f.department||null,f.nationality||null,
      f.passportNo||null,f.passportExpiry||null,f.emiratesId||null,f.emiratesExpiry||null,
      f.visaNo||null,f.visaExpiry||null,f.labourCard||null,f.labourExpiry||null,
      f.basicSalary||0,f.housing||0,f.transport||0,f.otherAllowance||0,f.joiningDate||null,f.notes||null);
    const [row] = await db.$queryRawUnsafe(`SELECT * FROM Employee WHERE id=?`,id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
router.put('/:id', auth, async (req,res) => {
  try {
    const db = req.db;
    const f = req.body;
    await db.$executeRawUnsafe(`UPDATE Employee SET name=?,email=?,phone=?,designation=?,department=?,nationality=?,passportNo=?,passportExpiry=?,emiratesId=?,emiratesExpiry=?,visaNo=?,visaExpiry=?,labourCard=?,labourExpiry=?,basicSalary=?,housing=?,transport=?,otherAllowance=?,joiningDate=?,notes=?,updatedAt=datetime('now') WHERE id=?`,
      f.name,f.email||null,f.phone||null,f.designation||null,f.department||null,f.nationality||null,
      f.passportNo||null,f.passportExpiry||null,f.emiratesId||null,f.emiratesExpiry||null,
      f.visaNo||null,f.visaExpiry||null,f.labourCard||null,f.labourExpiry||null,
      f.basicSalary||0,f.housing||0,f.transport||0,f.otherAllowance||0,f.joiningDate||null,f.notes||null,req.params.id);
    const [row] = await db.$queryRawUnsafe(`SELECT * FROM Employee WHERE id=?`,req.params.id);
    res.json(row);
  } catch(e){res.status(400).json({error:e.message});}
});
module.exports = router;
