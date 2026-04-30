const { initMasterDB, getMasterDB, initCompanyDB, getCompanyDB } = require('../src/services/multidb');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');

async function main() {
  console.log('Seeding DdotsMedia ERP (Multi-tenant)...');
  await initMasterDB();
  const masterDB = getMasterDB();

  // Super Admin
  const existing = await masterDB.$queryRawUnsafe(`SELECT id FROM SuperAdmin WHERE email='superadmin@ddotsmedia.com' LIMIT 1`);
  if (!existing.length) {
    const hash = await bcrypt.hash('SuperAdmin@123', 10);
    await masterDB.$executeRawUnsafe(`INSERT INTO SuperAdmin (id,name,email,password) VALUES (?,?,?,?)`, uuid(), 'Super Admin', 'superadmin@ddotsmedia.com', hash);
    console.log('✅ Super Admin: superadmin@ddotsmedia.com / SuperAdmin@123');
  }

  // Demo company
  const slug = 'demo-company';
  const existingCo = await masterDB.$queryRawUnsafe(`SELECT id FROM Company WHERE slug=? LIMIT 1`, slug);
  if (!existingCo.length) {
    const coId = uuid();
    await masterDB.$executeRawUnsafe(
      `INSERT INTO Company (id,name,slug,email,phone,city,trn,plan) VALUES (?,?,?,?,?,?,?,?)`,
      coId, 'Demo Company LLC', slug, 'info@democompany.ae', '+971501234567', 'Dubai', '100123456700003', 'pro'
    );
    console.log('✅ Demo company created: slug = demo-company');

    const cdb = await initCompanyDB(slug);
    const hash = await bcrypt.hash('Admin@123', 10);
    await cdb.$executeRawUnsafe(`INSERT INTO User (id,name,email,password,role) VALUES (?,?,?,?,?)`, uuid(), 'Company Admin', 'admin@democompany.ae', hash, 'admin');

    // Sample data
    const custId = uuid();
    await cdb.$executeRawUnsafe(`INSERT INTO Customer (id,code,name,phone,city,trn,type) VALUES (?,?,?,?,?,?,?)`, custId,'CUST-0001','Al Futtaim Group','+971501234567','Dubai','100123456700003','company');
    const prodId = uuid();
    await cdb.$executeRawUnsafe(`INSERT INTO Product (id,code,name,unit,costPrice,sellPrice,vatRate,stock,minStock) VALUES (?,?,?,?,?,?,?,?,?)`, prodId,'PRD-0001','A4 Paper Ream','ream',12,18,5,50,10);
    const empId = uuid();
    const in2m = new Date(); in2m.setMonth(in2m.getMonth()+2);
    await cdb.$executeRawUnsafe(`INSERT INTO Employee (id,empNo,name,designation,department,nationality,basicSalary,housing,transport,visaExpiry) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      empId,'EMP-0001','Mohammed Al Hassan','Sales Manager','Sales','UAE',8000,2000,500,in2m.toISOString());

    console.log('✅ Demo company admin: admin@democompany.ae / Admin@123');
  }

  console.log('\n=== Login Info ===');
  console.log('Super Admin: superadmin@ddotsmedia.com / SuperAdmin@123');
  console.log('Demo Company: admin@democompany.ae / Admin@123 (Company: demo-company)');
}

main().catch(console.error).finally(()=>process.exit(0));
