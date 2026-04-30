const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

router.get('/:month', auth, async (req,res) => {
  const db = req.db;
  const rows = await db.$queryRawUnsafe(`SELECT s.*, e.name as empName, e.empNo, e.designation, e.department FROM Salary s LEFT JOIN Employee e ON s.employeeId=e.id WHERE s.month=?`,req.params.month);
  res.json(rows.map(r=>({...r,employee:{name:r.empName,empNo:r.empNo,designation:r.designation,department:r.department}})));
});
router.post('/generate', auth, async (req,res) => {
  try {
    const {month} = req.body;
    const db = req.db;
    const emps = await db.$queryRawUnsafe(`SELECT * FROM Employee WHERE active=1`);
    for(const e of emps){
      const net=(e.basicSalary||0)+(e.housing||0)+(e.transport||0)+(e.otherAllowance||0);
      const [existing] = await db.$queryRawUnsafe(`SELECT id FROM Salary WHERE employeeId=? AND month=?`,e.id,month);
      if(!existing){
        const id = uuid();
        await db.$executeRawUnsafe(`INSERT INTO Salary (id,employeeId,month,basicSalary,housing,transport,otherAllow,netSalary) VALUES (?,?,?,?,?,?,?,?)`,
          id,e.id,month,e.basicSalary||0,e.housing||0,e.transport||0,e.otherAllowance||0,net);
      }
    }
    const rows = await db.$queryRawUnsafe(`SELECT s.*, e.name as empName, e.empNo FROM Salary s LEFT JOIN Employee e ON s.employeeId=e.id WHERE s.month=?`,month);
    res.json(rows.map(r=>({...r,employee:{name:r.empName,empNo:r.empNo}})));
  } catch(e){res.status(400).json({error:e.message});}
});
router.patch('/:id/approve', auth, async (req,res) => {
  await req.db.$executeRawUnsafe(`UPDATE Salary SET status='approved' WHERE id=?`,req.params.id);
  res.json({ok:true});
});
module.exports = router;
