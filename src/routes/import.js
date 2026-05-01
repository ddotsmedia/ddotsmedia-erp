const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Use memory storage — parse in-memory, don't save files
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.xlsx','.xls','.csv'].includes(ext)) cb(null, true);
    else cb(new Error('Only .xlsx, .xls, .csv files allowed'));
  }
});

// Parse uploaded file → array of row objects
function parseFile(buffer, originalname) {
  const ext = path.extname(originalname).toLowerCase();
  if (ext === '.csv') {
    return parseCSV(buffer.toString('utf8'));
  } else {
    try {
      const XLSX = require('xlsx');
      const wb = XLSX.read(buffer, { type: 'buffer', cellDates: true });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: '', raw: false });
      return rows;
    } catch(xlsxErr) {
      // Fallback: try to convert xlsx to csv-like using manual zip parsing
      throw new Error('Could not parse Excel file. Please save as CSV and try again, or run npm install on the server. Error: ' + xlsxErr.message);
    }
  }
}

function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map(h => h.replace(/"/g,'').trim());
  return lines.slice(1).filter(l=>l.trim()).map(line => {
    const vals = line.split(',').map(v => v.replace(/"/g,'').trim());
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
    return obj;
  });
}

function normalize(row, aliases) {
  // Map common column name variants → standard field names
  const result = {};
  for (const [field, variants] of Object.entries(aliases)) {
    for (const variant of variants) {
      const key = Object.keys(row).find(k => k.trim().toLowerCase() === variant.toLowerCase());
      if (key !== undefined) { result[field] = row[key]; break; }
    }
    if (result[field] === undefined) result[field] = '';
  }
  return result;
}

// ── Download templates ─────────────────────────────────────────────────────────
router.get('/template/:type', auth, async (req, res) => {
  const XLSX = require('xlsx');
  const templates = {
    customers: {
      headers: ['code','name','email','phone','mobile','address','city','country','trn','type','creditLimit','notes'],
      sample: [['CUST-0001','Al Futtaim Group LLC','info@alfuttaim.ae','+971501234567','+971551234567','Dubai Mall, Dubai','Dubai','UAE','100123456700003','company',50000,'']]
    },
    products: {
      headers: ['code','name','description','category','unit','costPrice','sellPrice','vatRate','stock','minStock'],
      sample: [['PRD-0001','A4 Paper Ream','Office paper 80gsm','Stationery','ream',12,18,5,100,20]]
    },
    employees: {
      headers: ['empNo','name','email','phone','designation','department','nationality','passportNo','passportExpiry','emiratesId','emiratesExpiry','visaNo','visaExpiry','basicSalary','housing','transport','otherAllowance','joiningDate'],
      sample: [['EMP-0001','Mohammed Al Hassan','mohammed@company.ae','+971501234567','Sales Manager','Sales','UAE','P1234567','2027-06-30','784-1990-1234567-1','2026-12-31','101234567','2026-12-31',8000,2000,500,0,'2022-01-15']]
    },
    suppliers: {
      headers: ['code','name','email','phone','address','city','country','trn','notes'],
      sample: [['SUPP-0001','Gulf Paper Trading LLC','info@gulfpaper.ae','+971504001234','Industrial Area, Sharjah','Sharjah','UAE','200100123400003','']]
    },
    expenses: {
      headers: ['date','category','description','amount','vatAmount','payMethod','reference','notes'],
      sample: [['2026-04-01','Rent','Office Rent April 2026',12000,0,'bank','CHQ-001','']]
    },
    invoices: {
      headers: ['customerCode','date','dueDate','productCode','description','qty','unitPrice','vatRate','notes'],
      sample: [['CUST-0001','2026-04-01','2026-05-01','PRD-0001','A4 Paper Ream',10,18,5,'']]
    },
  };

  const tmpl = templates[req.params.type];
  if (!tmpl) return res.status(404).json({ error: 'Template not found' });

  const wb = XLSX.utils.book_new();
  const data = [tmpl.headers, ...tmpl.sample];
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Style header row
  ws['!cols'] = tmpl.headers.map(() => ({ wch: 20 }));
  XLSX.utils.book_append_sheet(wb, ws, 'Data');

  // Add instructions sheet
  const instr = [
    ['DdotsMedia ERP — Import Template'],
    [''],
    ['Instructions:'],
    ['1. Fill in your data starting from row 2 (row 1 is the header — do not delete)'],
    ['2. Delete the sample row before importing'],
    ['3. Required fields: ' + tmpl.headers.slice(0, 3).join(', ')],
    ['4. Dates format: YYYY-MM-DD (e.g. 2026-04-15)'],
    ['5. Save as .xlsx or .csv before uploading'],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(instr);
  XLSX.utils.book_append_sheet(wb, ws2, 'Instructions');

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="import_${req.params.type}_template.xlsx"`);
  res.send(buf);
});

// ── Import Customers ──────────────────────────────────────────────────────────
router.post('/customers', auth, upload.single('file'), async (req, res) => {
  try {
    const rows = parseFile(req.file.buffer, req.file.originalname);
    const db = req.db;
    let created = 0, updated = 0, errors = [];

    for (const [i, row] of rows.entries()) {
      try {
        const r = normalize(row, {
          code:        ['code','Code','Customer Code','customer_code'],
          name:        ['name','Name','Customer Name','customer_name','Company Name'],
          email:       ['email','Email'],
          phone:       ['phone','Phone','Tel'],
          mobile:      ['mobile','Mobile'],
          address:     ['address','Address'],
          city:        ['city','City'],
          country:     ['country','Country'],
          trn:         ['trn','TRN','VAT Number'],
          type:        ['type','Type','customer_type'],
          creditLimit: ['creditLimit','Credit Limit','credit_limit'],
          notes:       ['notes','Notes'],
        });
        if (!r.name) { errors.push(`Row ${i+2}: name is required`); continue; }

        const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Customer`);
        const code = r.code || `CUST-${String((cnt.n||0)+created+1).padStart(4,'0')}`;

        const existing = await db.$queryRawUnsafe(`SELECT id FROM Customer WHERE code=? LIMIT 1`, code);
        if (existing.length) {
          await db.$executeRawUnsafe(`UPDATE Customer SET name=?,email=?,phone=?,mobile=?,address=?,city=?,country=?,trn=?,type=?,creditLimit=?,notes=?,updatedAt=datetime('now') WHERE code=?`,
            r.name, r.email||null, r.phone||null, r.mobile||null, r.address||null,
            r.city||null, r.country||'UAE', r.trn||null, r.type||'company',
            parseFloat(r.creditLimit)||0, r.notes||null, code);
          updated++;
        } else {
          await db.$executeRawUnsafe(`INSERT INTO Customer (id,code,name,email,phone,mobile,address,city,country,trn,type,creditLimit,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
            uuid(), code, r.name, r.email||null, r.phone||null, r.mobile||null,
            r.address||null, r.city||null, r.country||'UAE', r.trn||null,
            r.type||'company', parseFloat(r.creditLimit)||0, r.notes||null);
          created++;
        }
      } catch(e) { errors.push(`Row ${i+2}: ${e.message}`); }
    }
    res.json({ total: rows.length, created, updated, errors });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Import Products ───────────────────────────────────────────────────────────
router.post('/products', auth, upload.single('file'), async (req, res) => {
  try {
    const rows = parseFile(req.file.buffer, req.file.originalname);
    const db = req.db;
    let created = 0, updated = 0, errors = [];

    for (const [i, row] of rows.entries()) {
      try {
        const r = normalize(row, {
          code:        ['code','Code','Product Code','SKU','Barcode'],
          name:        ['name','Name','Product Name','Item Name'],
          description: ['description','Description'],
          category:    ['category','Category'],
          unit:        ['unit','Unit','UOM'],
          costPrice:   ['costPrice','Cost Price','cost_price','Cost'],
          sellPrice:   ['sellPrice','Sell Price','sell_price','Sale Price','Price'],
          vatRate:     ['vatRate','VAT Rate','vat_rate','VAT%'],
          stock:       ['stock','Stock','Quantity','Qty','Opening Stock'],
          minStock:    ['minStock','Min Stock','Minimum Stock','Reorder Level'],
        });
        if (!r.name) { errors.push(`Row ${i+2}: name is required`); continue; }

        const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Product`);
        const code = r.code || `PRD-${String((cnt.n||0)+created+1).padStart(4,'0')}`;

        const existing = await db.$queryRawUnsafe(`SELECT id FROM Product WHERE code=? LIMIT 1`, code);
        if (existing.length) {
          await db.$executeRawUnsafe(`UPDATE Product SET name=?,description=?,category=?,unit=?,costPrice=?,sellPrice=?,vatRate=?,stock=?,minStock=?,updatedAt=datetime('now') WHERE code=?`,
            r.name, r.description||null, r.category||null, r.unit||'pcs',
            parseFloat(r.costPrice)||0, parseFloat(r.sellPrice)||0,
            parseFloat(r.vatRate)||5, parseFloat(r.stock)||0, parseFloat(r.minStock)||0, code);
          updated++;
        } else {
          await db.$executeRawUnsafe(`INSERT INTO Product (id,code,name,description,category,unit,costPrice,sellPrice,vatRate,stock,minStock) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
            uuid(), code, r.name, r.description||null, r.category||null, r.unit||'pcs',
            parseFloat(r.costPrice)||0, parseFloat(r.sellPrice)||0,
            parseFloat(r.vatRate)||5, parseFloat(r.stock)||0, parseFloat(r.minStock)||0);
          created++;
        }
      } catch(e) { errors.push(`Row ${i+2}: ${e.message}`); }
    }
    res.json({ total: rows.length, created, updated, errors });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Import Employees ──────────────────────────────────────────────────────────
router.post('/employees', auth, upload.single('file'), async (req, res) => {
  try {
    const rows = parseFile(req.file.buffer, req.file.originalname);
    const db = req.db;
    let created = 0, updated = 0, errors = [];

    for (const [i, row] of rows.entries()) {
      try {
        const r = normalize(row, {
          empNo:          ['empNo','Emp No','Employee No','emp_no','Employee ID'],
          name:           ['name','Name','Full Name','Employee Name'],
          email:          ['email','Email'],
          phone:          ['phone','Phone'],
          designation:    ['designation','Designation','Job Title','Position'],
          department:     ['department','Department'],
          nationality:    ['nationality','Nationality'],
          passportNo:     ['passportNo','Passport No','Passport Number'],
          passportExpiry: ['passportExpiry','Passport Expiry','passport_expiry'],
          emiratesId:     ['emiratesId','Emirates ID','Emirates No'],
          emiratesExpiry: ['emiratesExpiry','Emirates Expiry','eid_expiry'],
          visaNo:         ['visaNo','Visa No','Visa Number'],
          visaExpiry:     ['visaExpiry','Visa Expiry','visa_expiry'],
          basicSalary:    ['basicSalary','Basic Salary','Basic','basic_salary'],
          housing:        ['housing','Housing','Housing Allowance'],
          transport:      ['transport','Transport','Transport Allowance'],
          otherAllowance: ['otherAllowance','Other Allowance','Other'],
          joiningDate:    ['joiningDate','Joining Date','Start Date','Date of Joining'],
        });
        if (!r.name) { errors.push(`Row ${i+2}: name is required`); continue; }

        const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Employee`);
        const empNo = r.empNo || `EMP-${String((cnt.n||0)+created+1).padStart(4,'0')}`;

        const existing = await db.$queryRawUnsafe(`SELECT id FROM Employee WHERE empNo=? LIMIT 1`, empNo);

        const formatDate = d => {
          if (!d) return null;
          if (d instanceof Date) return d.toISOString().split('T')[0];
          const s = String(d).trim();
          if (!s || s === '0' || s === '') return null;
          return s;
        };

        if (existing.length) {
          await db.$executeRawUnsafe(`UPDATE Employee SET name=?,email=?,phone=?,designation=?,department=?,nationality=?,passportNo=?,passportExpiry=?,emiratesId=?,emiratesExpiry=?,visaNo=?,visaExpiry=?,basicSalary=?,housing=?,transport=?,otherAllowance=?,joiningDate=?,updatedAt=datetime('now') WHERE empNo=?`,
            r.name, r.email||null, r.phone||null, r.designation||null, r.department||null,
            r.nationality||null, r.passportNo||null, formatDate(r.passportExpiry),
            r.emiratesId||null, formatDate(r.emiratesExpiry),
            r.visaNo||null, formatDate(r.visaExpiry),
            parseFloat(r.basicSalary)||0, parseFloat(r.housing)||0,
            parseFloat(r.transport)||0, parseFloat(r.otherAllowance)||0,
            formatDate(r.joiningDate), empNo);
          updated++;
        } else {
          await db.$executeRawUnsafe(`INSERT INTO Employee (id,empNo,name,email,phone,designation,department,nationality,passportNo,passportExpiry,emiratesId,emiratesExpiry,visaNo,visaExpiry,basicSalary,housing,transport,otherAllowance,joiningDate,active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`,
            uuid(), empNo, r.name, r.email||null, r.phone||null, r.designation||null,
            r.department||null, r.nationality||null, r.passportNo||null, formatDate(r.passportExpiry),
            r.emiratesId||null, formatDate(r.emiratesExpiry),
            r.visaNo||null, formatDate(r.visaExpiry),
            parseFloat(r.basicSalary)||0, parseFloat(r.housing)||0,
            parseFloat(r.transport)||0, parseFloat(r.otherAllowance)||0, formatDate(r.joiningDate));
          created++;
        }
      } catch(e) { errors.push(`Row ${i+2}: ${e.message}`); }
    }
    res.json({ total: rows.length, created, updated, errors });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Import Suppliers ──────────────────────────────────────────────────────────
router.post('/suppliers', auth, upload.single('file'), async (req, res) => {
  try {
    const rows = parseFile(req.file.buffer, req.file.originalname);
    const db = req.db;
    let created = 0, updated = 0, errors = [];

    for (const [i, row] of rows.entries()) {
      try {
        const r = normalize(row, {
          code:    ['code','Code','Supplier Code'],
          name:    ['name','Name','Supplier Name','Company'],
          email:   ['email','Email'],
          phone:   ['phone','Phone','Tel'],
          address: ['address','Address'],
          city:    ['city','City'],
          country: ['country','Country'],
          trn:     ['trn','TRN','VAT Number'],
          notes:   ['notes','Notes'],
        });
        if (!r.name) { errors.push(`Row ${i+2}: name required`); continue; }
        const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Supplier`);
        const code = r.code || `SUPP-${String((cnt.n||0)+created+1).padStart(4,'0')}`;
        const existing = await db.$queryRawUnsafe(`SELECT id FROM Supplier WHERE code=? LIMIT 1`, code);
        if (existing.length) {
          await db.$executeRawUnsafe(`UPDATE Supplier SET name=?,email=?,phone=?,address=?,city=?,country=?,trn=?,notes=?,updatedAt=datetime('now') WHERE code=?`,
            r.name, r.email||null, r.phone||null, r.address||null, r.city||null, r.country||'UAE', r.trn||null, r.notes||null, code);
          updated++;
        } else {
          await db.$executeRawUnsafe(`INSERT INTO Supplier (id,code,name,email,phone,address,city,country,trn,notes,active) VALUES (?,?,?,?,?,?,?,?,?,?,1)`,
            uuid(), code, r.name, r.email||null, r.phone||null, r.address||null, r.city||null, r.country||'UAE', r.trn||null, r.notes||null);
          created++;
        }
      } catch(e) { errors.push(`Row ${i+2}: ${e.message}`); }
    }
    res.json({ total: rows.length, created, updated, errors });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Import Expenses ───────────────────────────────────────────────────────────
router.post('/expenses', auth, upload.single('file'), async (req, res) => {
  try {
    const rows = parseFile(req.file.buffer, req.file.originalname);
    const db = req.db;
    let created = 0, errors = [];

    for (const [i, row] of rows.entries()) {
      try {
        const r = normalize(row, {
          date:        ['date','Date'],
          category:    ['category','Category'],
          description: ['description','Description','Details'],
          amount:      ['amount','Amount'],
          vatAmount:   ['vatAmount','VAT Amount','VAT','vat_amount'],
          payMethod:   ['payMethod','Pay Method','Payment Method','Method'],
          reference:   ['reference','Reference','Ref'],
          notes:       ['notes','Notes'],
        });
        if (!r.amount) { errors.push(`Row ${i+2}: amount required`); continue; }
        await db.$executeRawUnsafe(`INSERT INTO Expense (id,date,category,description,amount,vatAmount,payMethod,reference,notes) VALUES (?,?,?,?,?,?,?,?,?)`,
          uuid(), r.date||new Date().toISOString().split('T')[0],
          r.category||'General', r.description||'Imported',
          parseFloat(r.amount)||0, parseFloat(r.vatAmount)||0,
          r.payMethod||'bank', r.reference||null, r.notes||null);
        created++;
      } catch(e) { errors.push(`Row ${i+2}: ${e.message}`); }
    }
    res.json({ total: rows.length, created, errors });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Import Invoices ───────────────────────────────────────────────────────────
router.post('/invoices', auth, upload.single('file'), async (req, res) => {
  try {
    const rows = parseFile(req.file.buffer, req.file.originalname);
    const db = req.db;
    let created = 0, errors = [];

    // Group rows by invoice (same customerCode + date = same invoice)
    const groups = {};
    for (const row of rows) {
      const r = normalize(row, {
        customerCode: ['customerCode','Customer Code','customer_code','Customer'],
        date:         ['date','Date','Invoice Date'],
        dueDate:      ['dueDate','Due Date','due_date'],
        productCode:  ['productCode','Product Code','product_code','Item Code'],
        description:  ['description','Description','Item','Product'],
        qty:          ['qty','Qty','Quantity'],
        unitPrice:    ['unitPrice','Unit Price','unit_price','Price'],
        vatRate:      ['vatRate','VAT Rate','VAT%'],
        notes:        ['notes','Notes'],
      });
      const key = `${r.customerCode}|${r.date}`;
      if (!groups[key]) groups[key] = { customerCode: r.customerCode, date: r.date, dueDate: r.dueDate, notes: r.notes, items: [] };
      groups[key].items.push(r);
    }

    for (const [key, inv] of Object.entries(groups)) {
      try {
        const customers = await db.$queryRawUnsafe(`SELECT id FROM Customer WHERE code=? OR name=? LIMIT 1`, inv.customerCode, inv.customerCode);
        if (!customers.length) { errors.push(`Invoice for "${inv.customerCode}": customer not found`); continue; }
        const customerId = customers[0].id;

        const [cnt] = await db.$queryRawUnsafe(`SELECT COUNT(*) as n FROM Invoice`);
        const number = `INV-${new Date().getFullYear()}-${String((cnt.n||0)+created+1).padStart(5,'0')}`;
        let subtotal = 0, vatAmount = 0;
        const items = [];
        for (const it of inv.items) {
          const qty = parseFloat(it.qty) || 1;
          const price = parseFloat(it.unitPrice) || 0;
          const vat = parseFloat(it.vatRate) || 5;
          const lineTotal = qty * price;
          const lineVat = lineTotal * (vat / 100);
          subtotal += lineTotal; vatAmount += lineVat;
          let productId = null;
          if (it.productCode) {
            const prods = await db.$queryRawUnsafe(`SELECT id FROM Product WHERE code=? LIMIT 1`, it.productCode);
            if (prods.length) productId = prods[0].id;
          }
          items.push({ productId, description: it.description || it.productCode || 'Item', qty, unitPrice: price, vatRate: vat, vatAmount: lineVat, total: lineTotal + lineVat });
        }

        const id = uuid();
        await db.$executeRawUnsafe(`INSERT INTO Invoice (id,number,customerId,date,dueDate,subtotal,vatAmount,total,paid,status,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
          id, number, customerId, inv.date||new Date().toISOString().split('T')[0], inv.dueDate||null,
          subtotal, vatAmount, subtotal+vatAmount, 0, 'draft', inv.notes||null);
        for (const item of items) {
          await db.$executeRawUnsafe(`INSERT INTO InvoiceItem (id,invoiceId,productId,description,qty,unitPrice,vatRate,vatAmount,total) VALUES (?,?,?,?,?,?,?,?,?)`,
            uuid(), id, item.productId, item.description, item.qty, item.unitPrice, item.vatRate, item.vatAmount, item.total);
        }
        created++;
      } catch(e) { errors.push(`Invoice ${key}: ${e.message}`); }
    }
    res.json({ total: Object.keys(groups).length, created, errors });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
