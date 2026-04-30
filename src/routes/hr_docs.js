const router = require('express').Router();
const auth = require('../middleware/auth');

router.get('/expiring', auth, async (req,res) => {
  const days = parseInt(req.query.days||'30');
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate()+days);
  const cutoffStr = cutoff.toISOString();
  const emps = await req.db.$queryRawUnsafe(`SELECT * FROM Employee WHERE active=1`);
  const result = [];
  for(const e of emps){
    for(const [type,expiryKey,noKey] of [['Visa','visaExpiry','visaNo'],['Passport','passportExpiry','passportNo'],['Emirates ID','emiratesExpiry','emiratesId'],['Labour Card','labourExpiry','labourCard']]){
      if(e[expiryKey] && new Date(e[expiryKey]) <= cutoff){
        result.push({employeeId:e.id,employeeName:e.name,empNo:e.empNo,docType:type,expiry:e[expiryKey],docNo:e[noKey]});
      }
    }
  }
  result.sort((a,b)=>new Date(a.expiry)-new Date(b.expiry));
  res.json(result);
});
module.exports = router;
