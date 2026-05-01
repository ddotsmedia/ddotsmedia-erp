const { initMasterDB, getMasterDB, initCompanyDB, getCompanyDB } = require('../src/services/multidb');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');

async function main() {
  console.log('Seeding DdotsMedia ERP...');
  await initMasterDB();
  const masterDB = getMasterDB();

  // Super Admin
  const existing = await masterDB.$queryRawUnsafe(`SELECT id FROM SuperAdmin WHERE email='superadmin@ddotsmedia.com' LIMIT 1`);
  if (!existing.length) {
    const hash = await bcrypt.hash('SuperAdmin@123', 10);
    await masterDB.$executeRawUnsafe(`INSERT INTO SuperAdmin (id,name,email,password) VALUES (?,?,?,?)`,
      uuid(), 'Super Admin', 'superadmin@ddotsmedia.com', hash);
    console.log('✅ Super Admin: superadmin@ddotsmedia.com / SuperAdmin@123');
  }

  // Demo company
  const slug = 'demo-company';
  const existingCo = await masterDB.$queryRawUnsafe(`SELECT id FROM Company WHERE slug=? LIMIT 1`, slug);
  let coId;
  if (!existingCo.length) {
    coId = uuid();
    await masterDB.$executeRawUnsafe(
      `INSERT INTO Company (id,name,slug,email,phone,city,trn,plan) VALUES (?,?,?,?,?,?,?,?)`,
      coId, 'Demo Company LLC', slug, 'info@democompany.ae', '+971501234567', 'Dubai', '100123456700003', 'pro'
    );
    console.log('✅ Demo company created');
  } else {
    coId = existingCo[0].id;
  }

  const cdb = await initCompanyDB(slug);

  // Admin user
  const existingUser = await cdb.$queryRawUnsafe(`SELECT id FROM User WHERE email='admin@democompany.ae' LIMIT 1`);
  if (!existingUser.length) {
    const hash = await bcrypt.hash('Admin@123', 10);
    await cdb.$executeRawUnsafe(`INSERT INTO User (id,name,email,password,role) VALUES (?,?,?,?,?)`,
      uuid(), 'System Admin', 'admin@democompany.ae', hash, 'admin');
    console.log('✅ Demo admin: admin@democompany.ae / Admin@123');
  }

  // ── Customers ────────────────────────────────────────────────────────────────
  const customers = [
    { code:'CUST-0001', name:'Al Futtaim Group LLC',    phone:'+971501234567', city:'Dubai',     trn:'100123456700003', type:'company',    balance:15000 },
    { code:'CUST-0002', name:'Emaar Properties PJSC',   phone:'+971504567890', city:'Dubai',     trn:'100456789000003', type:'company',    balance:8500  },
    { code:'CUST-0003', name:'ADNOC Distribution',      phone:'+971507891234', city:'Abu Dhabi', trn:'100789123000003', type:'company',    balance:22000 },
    { code:'CUST-0004', name:'Majid Al Futtaim',        phone:'+971502345678', city:'Dubai',     trn:'100234567800003', type:'company',    balance:5200  },
    { code:'CUST-0005', name:'Ahmed Al Mansoori',       phone:'+971509876543', city:'Sharjah',   trn:'',               type:'individual', balance:1800  },
    { code:'CUST-0006', name:'Dubai Holding LLC',       phone:'+971503456789', city:'Dubai',     trn:'100345678900003', type:'company',    balance:9800  },
    { code:'CUST-0007', name:'Aldar Properties',        phone:'+971506543210', city:'Abu Dhabi', trn:'100654321000003', type:'company',    balance:3400  },
    { code:'CUST-0008', name:'Fatima Mohammed Al Ali',  phone:'+971508765432', city:'Ajman',     trn:'',               type:'individual', balance:750   },
  ];
  for (const c of customers) {
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM Customer WHERE code=? LIMIT 1`, c.code);
    if (!ex.length) {
      await cdb.$executeRawUnsafe(
        `INSERT INTO Customer (id,code,name,phone,city,trn,type,balance,active) VALUES (?,?,?,?,?,?,?,?,1)`,
        uuid(), c.code, c.name, c.phone, c.city, c.trn||null, c.type, c.balance
      );
    }
  }

  // ── Suppliers ────────────────────────────────────────────────────────────────
  const suppliers = [
    { code:'SUPP-0001', name:'Gulf Paper Trading LLC',       city:'Dubai',     phone:'+971504001234', trn:'200100123400003' },
    { code:'SUPP-0002', name:'Emirates Office Solutions',    city:'Sharjah',   phone:'+971502001234', trn:'200200234500003' },
    { code:'SUPP-0003', name:'Abu Dhabi Printing Press',     city:'Abu Dhabi', phone:'+971502345001', trn:'200300345600003' },
    { code:'SUPP-0004', name:'Dubai Tech Supplies Co.',      city:'Dubai',     phone:'+971503456001', trn:'200400456700003' },
  ];
  for (const s of suppliers) {
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM Supplier WHERE code=? LIMIT 1`, s.code);
    if (!ex.length) {
      await cdb.$executeRawUnsafe(
        `INSERT INTO Supplier (id,code,name,phone,city,trn,active) VALUES (?,?,?,?,?,?,1)`,
        uuid(), s.code, s.name, s.phone, s.city, s.trn
      );
    }
  }

  // ── Products ─────────────────────────────────────────────────────────────────
  const products = [
    { code:'PRD-0001', name:'A4 Paper Ream',           unit:'ream', cost:12,   sell:18,   vat:5, stock:120, min:20, cat:'Stationery'  },
    { code:'PRD-0002', name:'Office Desk Chair',        unit:'pcs',  cost:350,  sell:550,  vat:5, stock:15,  min:3,  cat:'Furniture'   },
    { code:'PRD-0003', name:'HP Printer Toner 85A',     unit:'pcs',  cost:85,   sell:135,  vat:5, stock:4,   min:5,  cat:'Electronics' },
    { code:'PRD-0004', name:'Executive Desk 160cm',     unit:'pcs',  cost:1200, sell:1850, vat:5, stock:6,   min:2,  cat:'Furniture'   },
    { code:'PRD-0005', name:'Filing Cabinet 4-Drawer',  unit:'pcs',  cost:280,  sell:420,  vat:5, stock:8,   min:2,  cat:'Furniture'   },
    { code:'PRD-0006', name:'Whiteboard 120x90cm',      unit:'pcs',  cost:95,   sell:150,  vat:5, stock:10,  min:3,  cat:'Stationery'  },
    { code:'PRD-0007', name:'Laptop Dell Latitude',     unit:'pcs',  cost:3200, sell:4500, vat:5, stock:5,   min:2,  cat:'Electronics' },
    { code:'PRD-0008', name:'UPS 1000VA APC',           unit:'pcs',  cost:180,  sell:280,  vat:5, stock:3,   min:2,  cat:'Electronics' },
  ];
  for (const p of products) {
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM Product WHERE code=? LIMIT 1`, p.code);
    if (!ex.length) {
      await cdb.$executeRawUnsafe(
        `INSERT INTO Product (id,code,name,unit,costPrice,sellPrice,vatRate,stock,minStock,category,active) VALUES (?,?,?,?,?,?,?,?,?,?,1)`,
        uuid(), p.code, p.name, p.unit, p.cost, p.sell, p.vat, p.stock, p.min, p.cat
      );
    }
  }

  // ── Employees ────────────────────────────────────────────────────────────────
  function daysFromNow(d) { const dt=new Date(); dt.setDate(dt.getDate()+d); return dt.toISOString(); }
  const employees = [
    { no:'EMP-0001', name:'Mohammed Al Hassan',   designation:'Sales Manager',   dept:'Sales',     nat:'UAE',        basic:8000, housing:2000, transport:500, visa: daysFromNow(45),  passport: daysFromNow(300), eid: daysFromNow(180) },
    { no:'EMP-0002', name:'Priya Sharma',         designation:'Accountant',      dept:'Finance',   nat:'India',      basic:5500, housing:1500, transport:400, visa: daysFromNow(200), passport: daysFromNow(400), eid: daysFromNow(200) },
    { no:'EMP-0003', name:'John Williams',        designation:'IT Manager',      dept:'IT',        nat:'UK',         basic:9000, housing:2500, transport:600, visa: daysFromNow(20),  passport: daysFromNow(500), eid: daysFromNow(20)  },
    { no:'EMP-0004', name:'Fatima Al Rashidi',    designation:'HR Officer',      dept:'HR',        nat:'UAE',        basic:6000, housing:1800, transport:400, visa: daysFromNow(365), passport: daysFromNow(600), eid: daysFromNow(365) },
    { no:'EMP-0005', name:'Rajesh Kumar',         designation:'Sales Executive', dept:'Sales',     nat:'India',      basic:4500, housing:1200, transport:350, visa: daysFromNow(90),  passport: daysFromNow(250), eid: daysFromNow(90)  },
    { no:'EMP-0006', name:'Sarah Johnson',        designation:'Marketing Exec',  dept:'Marketing', nat:'Canada',     basic:7000, housing:2000, transport:500, visa: daysFromNow(150), passport: daysFromNow(700), eid: daysFromNow(150) },
  ];
  const empIds = {};
  for (const e of employees) {
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM Employee WHERE empNo=? LIMIT 1`, e.no);
    if (!ex.length) {
      const id = uuid();
      empIds[e.no] = id;
      await cdb.$executeRawUnsafe(
        `INSERT INTO Employee (id,empNo,name,designation,department,nationality,basicSalary,housing,transport,visaExpiry,passportExpiry,emiratesExpiry,joiningDate,active)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`,
        id, e.no, e.name, e.designation, e.dept, e.nat,
        e.basic, e.housing, e.transport,
        e.visa, e.passport, e.eid,
        new Date(Date.now() - Math.random()*365*2*86400000).toISOString()
      );
    } else {
      empIds[e.no] = ex[0].id;
    }
  }

  // ── Invoices ──────────────────────────────────────────────────────────────────
  const custs = await cdb.$queryRawUnsafe(`SELECT id,name FROM Customer LIMIT 8`);
  const prods = await cdb.$queryRawUnsafe(`SELECT id,name,sellPrice,vatRate FROM Product LIMIT 8`);

  const invoiceData = [
    { custIdx:0, total:9450,  vat:450,  paid:9450,  status:'paid',    daysAgo:45 },
    { custIdx:1, total:28350, vat:1350, paid:20000, status:'partial', daysAgo:30 },
    { custIdx:2, total:5512.5,vat:262.5,paid:5512.5,status:'paid',   daysAgo:20 },
    { custIdx:3, total:15750, vat:750,  paid:0,     status:'overdue', daysAgo:60 },
    { custIdx:4, total:2887.5,vat:137.5,paid:2887.5,status:'paid',   daysAgo:10 },
    { custIdx:5, total:47250, vat:2250, paid:30000, status:'partial', daysAgo:15 },
    { custIdx:6, total:8925,  vat:425,  paid:0,     status:'sent',    daysAgo:5  },
    { custIdx:7, total:1575,  vat:75,   paid:1575,  status:'paid',    daysAgo:3  },
  ];

  for (let i=0; i<invoiceData.length; i++) {
    const d = invoiceData[i];
    const cust = custs[d.custIdx] || custs[0];
    const number = `INV-2026-${String(i+1).padStart(5,'0')}`;
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM Invoice WHERE number=? LIMIT 1`, number);
    if (!ex.length) {
      const id = uuid();
      const date = new Date(Date.now() - d.daysAgo*86400000).toISOString().split('T')[0];
      const due  = new Date(Date.now() - (d.daysAgo-30)*86400000).toISOString().split('T')[0];
      await cdb.$executeRawUnsafe(
        `INSERT INTO Invoice (id,number,customerId,date,dueDate,subtotal,vatAmount,total,paid,status) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        id, number, cust.id, date, due, d.total-d.vat, d.vat, d.total, d.paid, d.status
      );
      // Add line item
      const prod = prods[i % prods.length];
      const qty = Math.round((d.total-d.vat) / prod.sellPrice) || 1;
      await cdb.$executeRawUnsafe(
        `INSERT INTO InvoiceItem (id,invoiceId,productId,description,qty,unitPrice,vatRate,vatAmount,total) VALUES (?,?,?,?,?,?,?,?,?)`,
        uuid(), id, prod.id, prod.name, qty, prod.sellPrice, prod.vatRate, d.vat, d.total
      );
    }
  }

  // ── Expenses ─────────────────────────────────────────────────────────────────
  const expenses = [
    { cat:'Rent',        desc:'Office Rent — April 2026',         amt:12000, vat:0,   method:'bank',  daysAgo:1  },
    { cat:'Utilities',   desc:'DEWA Electricity & Water',          amt:1850,  vat:92,  method:'bank',  daysAgo:5  },
    { cat:'Transport',   desc:'Vehicle fuel & maintenance',        amt:680,   vat:34,  method:'cash',  daysAgo:3  },
    { cat:'Marketing',   desc:'Google Ads — March campaign',       amt:3500,  vat:175, method:'card',  daysAgo:10 },
    { cat:'Stationery',  desc:'Office supplies purchase',          amt:420,   vat:21,  method:'cash',  daysAgo:7  },
    { cat:'Rent',        desc:'Office Rent — March 2026',         amt:12000, vat:0,   method:'bank',  daysAgo:31 },
    { cat:'Utilities',   desc:'Etisalat Internet & Phone',         amt:950,   vat:47,  method:'bank',  daysAgo:12 },
    { cat:'Travel',      desc:'Business trip Abu Dhabi',           amt:1200,  vat:60,  method:'card',  daysAgo:15 },
    { cat:'Software',    desc:'Microsoft 365 subscription',        amt:2800,  vat:140, method:'card',  daysAgo:20 },
    { cat:'Maintenance', desc:'AC service & office cleaning',      amt:750,   vat:37,  method:'cash',  daysAgo:8  },
  ];
  for (const e of expenses) {
    const date = new Date(Date.now()-e.daysAgo*86400000).toISOString().split('T')[0];
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM Expense WHERE description=? LIMIT 1`, e.desc);
    if (!ex.length) {
      await cdb.$executeRawUnsafe(
        `INSERT INTO Expense (id,category,description,amount,vatAmount,date,payMethod) VALUES (?,?,?,?,?,?,?)`,
        uuid(), e.cat, e.desc, e.amt, e.vat, date, e.method
      );
    }
  }

  // ── PDC Cheques ───────────────────────────────────────────────────────────────
  const pdcData = [
    { type:'receivable', party:'Al Futtaim Group LLC',  cheque:'CHQ-001234', bank:'Emirates NBD',    amt:15000, daysFromNow:5  },
    { type:'receivable', party:'Emaar Properties PJSC', cheque:'CHQ-005678', bank:'Abu Dhabi Bank',  amt:8500,  daysFromNow:15 },
    { type:'payable',    party:'Gulf Paper Trading',    cheque:'CHQ-009012', bank:'Dubai Islamic',   amt:4200,  daysFromNow:10 },
    { type:'receivable', party:'ADNOC Distribution',    cheque:'CHQ-003456', bank:'FAB',             amt:22000, daysFromNow:20 },
    { type:'payable',    party:'Emirates Office Soln',  cheque:'CHQ-007890', bank:'ADCB',            amt:1850,  daysFromNow:-5 },
  ];
  for (const p of pdcData) {
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM PDCCheque WHERE chequeNo=? LIMIT 1`, p.cheque);
    if (!ex.length) {
      const chequeDate = new Date(Date.now()+p.daysFromNow*86400000).toISOString().split('T')[0];
      const status = p.daysFromNow < 0 ? 'cleared' : 'pending';
      await cdb.$executeRawUnsafe(
        `INSERT INTO PDCCheque (id,type,party,chequeNo,bank,amount,chequeDate,status) VALUES (?,?,?,?,?,?,?,?)`,
        uuid(), p.type, p.party, p.cheque, p.bank, p.amt, chequeDate, status
      );
    }
  }

  // ── Petty Cash ────────────────────────────────────────────────────────────────
  const petty = [
    { type:'receipt',  desc:'Cash deposit from management',  amt:5000, cat:'Opening',   daysAgo:30 },
    { type:'payment',  desc:'Office refreshments',           amt:85,   cat:'Pantry',    daysAgo:2  },
    { type:'payment',  desc:'Courier charges',               amt:45,   cat:'Postage',   daysAgo:3  },
    { type:'payment',  desc:'Taxi for client meeting',       amt:65,   cat:'Transport', daysAgo:5  },
    { type:'receipt',  desc:'Petty cash replenishment',      amt:2000, cat:'Top-up',    daysAgo:7  },
    { type:'payment',  desc:'Printing & photocopying',       amt:120,  cat:'Stationery',daysAgo:4  },
    { type:'payment',  desc:'Staff tea & coffee',            amt:95,   cat:'Pantry',    daysAgo:1  },
  ];
  for (const p of petty) {
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM PettyCash WHERE description=? LIMIT 1`, p.desc);
    if (!ex.length) {
      const date = new Date(Date.now()-p.daysAgo*86400000).toISOString().split('T')[0];
      await cdb.$executeRawUnsafe(
        `INSERT INTO PettyCash (id,type,description,amount,category,date) VALUES (?,?,?,?,?,?)`,
        uuid(), p.type, p.desc, p.amt, p.cat, date
      );
    }
  }

  // ── Salary ────────────────────────────────────────────────────────────────────
  const empList = await cdb.$queryRawUnsafe(`SELECT * FROM Employee WHERE active=1`);
  const month = '2026-04';
  for (const e of empList) {
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM Salary WHERE employeeId=? AND month=? LIMIT 1`, e.id, month);
    if (!ex.length) {
      const net = (e.basicSalary||0)+(e.housing||0)+(e.transport||0)+(e.otherAllowance||0);
      await cdb.$executeRawUnsafe(
        `INSERT INTO Salary (id,employeeId,month,basicSalary,housing,transport,otherAllow,netSalary,status) VALUES (?,?,?,?,?,?,?,?,?)`,
        uuid(), e.id, month, e.basicSalary||0, e.housing||0, e.transport||0, e.otherAllowance||0, net, 'approved'
      );
    }
  }

  // ── CRM Leads ─────────────────────────────────────────────────────────────────
  await cdb.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS Lead (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, company TEXT, email TEXT, phone TEXT,
    source TEXT DEFAULT 'manual', status TEXT DEFAULT 'new',
    estimatedValue REAL DEFAULT 0, notes TEXT, assignedTo TEXT,
    followUpDate TEXT, createdAt TEXT DEFAULT (datetime('now')),
    updatedAt TEXT DEFAULT (datetime('now'))
  )`);
  const leads = [
    { name:'Khalid Al Mazrouei',  company:'Mazrouei Investments',   email:'khalid@mazrouei.ae',  phone:'+971501111111', source:'referral',  status:'qualified', val:85000, followUp: daysFromNow(2)  },
    { name:'Sarah Mitchell',      company:'Mitchell Consulting',     email:'sarah@mitchell.com',  phone:'+971502222222', source:'website',   status:'proposal',  val:42000, followUp: daysFromNow(1)  },
    { name:'Omar Hassan',         company:'Hassan Group',            email:'omar@hassangrp.ae',   phone:'+971503333333', source:'exhibition',status:'contacted', val:120000,followUp: daysFromNow(5)  },
    { name:'Jennifer Lee',        company:'Lee Asia Trading',        email:'jen@leeasia.com',      phone:'+971504444444', source:'email',     status:'new',       val:28000, followUp: daysFromNow(7)  },
    { name:'Ali Al Suwaidi',      company:'Al Suwaidi Holdings',     email:'ali@suwaidi.ae',       phone:'+971505555555', source:'phone',     status:'won',       val:95000, followUp: null             },
    { name:'Deepak Patel',        company:'Patel Enterprises',       email:'deepak@patel.in',      phone:'+971506666666', source:'referral',  status:'lost',      val:35000, followUp: null             },
  ];
  for (const l of leads) {
    const ex = await cdb.$queryRawUnsafe(`SELECT id FROM Lead WHERE email=? LIMIT 1`, l.email);
    if (!ex.length) {
      await cdb.$executeRawUnsafe(
        `INSERT INTO Lead (id,name,company,email,phone,source,status,estimatedValue,followUpDate) VALUES (?,?,?,?,?,?,?,?,?)`,
        uuid(), l.name, l.company, l.email, l.phone, l.source, l.status, l.val, l.followUp||null
      );
    }
  }

  console.log('\n=== Setup Complete ===');
  console.log('Super Admin:   superadmin@ddotsmedia.com / SuperAdmin@123');
  console.log('Company Login: admin@democompany.ae / Admin@123 | Company: demo-company');
  console.log('Demo Login:    Click "Try Demo" on the login page');
}

main().catch(console.error).finally(()=>process.exit(0));
