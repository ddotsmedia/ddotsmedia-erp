const router = require('express').Router();
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Logo upload storage
const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(process.cwd(), 'uploads', 'logos');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `logo_${Date.now()}${ext}`);
  }
});
const logoUpload = multer({ storage: logoStorage, limits: { fileSize: 2 * 1024 * 1024 } });

// ── Get company settings ───────────────────────────────────────────────────────
router.get('/company', auth, async (req, res) => {
  try {
    const [settings] = await req.db.$queryRawUnsafe(`SELECT * FROM CompanySettings WHERE id='main' LIMIT 1`);
    res.json(settings || {});
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Save company settings ──────────────────────────────────────────────────────
router.post('/company', auth, async (req, res) => {
  try {
    const { companyName, address, phone, email, website, trn, currency, vatRate,
            invoicePrefix, invoiceTerms, invoiceFooter, financialYearStart,
            smtpHost, smtpPort, smtpUser, smtpPass, bankName, bankAccount, iban,
            bankCode, invoiceNumberFormat } = req.body;
    const existing = await req.db.$queryRawUnsafe(`SELECT id FROM CompanySettings WHERE id='main' LIMIT 1`);
    if (existing.length) {
      await req.db.$executeRawUnsafe(`UPDATE CompanySettings SET
        companyName=?,address=?,phone=?,email=?,website=?,trn=?,currency=?,vatRate=?,
        invoicePrefix=?,invoiceTerms=?,invoiceFooter=?,financialYearStart=?,
        smtpHost=?,smtpPort=?,smtpUser=?,smtpPass=?,
        bankName=?,bankAccount=?,iban=?,bankCode=?,invoiceNumberFormat=?,
        updatedAt=datetime('now') WHERE id='main'`,
        companyName||null, address||null, phone||null, email||null, website||null,
        trn||null, currency||'AED', vatRate||5,
        invoicePrefix||'INV', invoiceTerms||null, invoiceFooter||null, financialYearStart||'01-01',
        smtpHost||null, smtpPort||null, smtpUser||null, smtpPass||null,
        bankName||null, bankAccount||null, iban||null, bankCode||null, invoiceNumberFormat||null
      );
    } else {
      await req.db.$executeRawUnsafe(`INSERT INTO CompanySettings (id,companyName,address,phone,email,website,trn,currency,vatRate,invoicePrefix,invoiceTerms,invoiceFooter,financialYearStart,smtpHost,smtpPort,smtpUser,smtpPass,bankName,bankAccount,iban,bankCode) VALUES ('main',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        companyName||null, address||null, phone||null, email||null, website||null,
        trn||null, currency||'AED', vatRate||5,
        invoicePrefix||'INV', invoiceTerms||null, invoiceFooter||null, financialYearStart||'01-01',
        smtpHost||null, smtpPort||null, smtpUser||null, smtpPass||null,
        bankName||null, bankAccount||null, iban||null, bankCode||null
      );
    }
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Upload company logo ────────────────────────────────────────────────────────
router.post('/logo', auth, logoUpload.single('logo'), async (req, res) => {
  try {
    const logoUrl = `/uploads/logos/${req.file.filename}`;
    const existing = await req.db.$queryRawUnsafe(`SELECT id FROM CompanySettings WHERE id='main' LIMIT 1`);
    if (existing.length) {
      await req.db.$executeRawUnsafe(`UPDATE CompanySettings SET logoUrl=? WHERE id='main'`, logoUrl);
    } else {
      await req.db.$executeRawUnsafe(`INSERT INTO CompanySettings (id,logoUrl) VALUES ('main',?)`, logoUrl);
    }
    res.json({ ok: true, logoUrl });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// ── Test SMTP ──────────────────────────────────────────────────────────────────
router.post('/test-email', auth, async (req, res) => {
  try {
    const { sendEmail } = require('./email');
    const [settings] = await req.db.$queryRawUnsafe(`SELECT * FROM CompanySettings WHERE id='main' LIMIT 1`).catch(()=>[{}]);
    const result = await sendEmail({
      to: req.body.testEmail || req.user.email,
      subject: 'DdotsMedia ERP — SMTP Test',
      html: '<p>SMTP is configured correctly! Your DdotsMedia ERP can now send emails.</p>',
      settings: settings || {}
    });
    res.json(result);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Backup database ────────────────────────────────────────────────────────────
router.get('/backup', auth, async (req, res) => {
  try {
    const dbDir = process.env.DB_DIR || path.join(process.cwd(), 'databases');
    const dbFiles = fs.readdirSync(dbDir).filter(f => f.endsWith('.db'));
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="erp-backup-${new Date().toISOString().split('T')[0]}.json"`);
    const backup = {};
    for (const file of dbFiles) {
      backup[file] = `${dbDir}/${file}`;
    }
    res.json({ message: 'To backup, copy the databases folder from the server', files: dbFiles, path: dbDir });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
