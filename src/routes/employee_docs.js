const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(process.cwd(), 'uploads', 'employees', req.params.employeeId || 'general');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuid()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS EmployeeDocument (
    id TEXT PRIMARY KEY, employeeId TEXT NOT NULL,
    docType TEXT NOT NULL, filename TEXT, originalName TEXT,
    fileSize INTEGER, uploadedAt TEXT DEFAULT (datetime('now')), notes TEXT
  )`);
}

// List employee documents
router.get('/:employeeId', auth, async (req, res) => {
  await ensureTables(req.db);
  const docs = await req.db.$queryRawUnsafe(`SELECT * FROM EmployeeDocument WHERE employeeId=? ORDER BY uploadedAt DESC`, req.params.employeeId);
  res.json(docs);
});

// Upload document
router.post('/:employeeId', auth, upload.single('file'), async (req, res) => {
  try {
    await ensureTables(req.db);
    const id = uuid();
    const { docType, notes } = req.body;
    await req.db.$executeRawUnsafe(
      `INSERT INTO EmployeeDocument (id,employeeId,docType,filename,originalName,fileSize,notes) VALUES (?,?,?,?,?,?,?)`,
      id, req.params.employeeId, docType||'other',
      req.file.filename, req.file.originalname, req.file.size, notes||null
    );
    res.json({ id, filename: req.file.filename });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

// Download document
router.get('/:employeeId/download/:docId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [doc] = await req.db.$queryRawUnsafe(`SELECT * FROM EmployeeDocument WHERE id=? AND employeeId=?`, req.params.docId, req.params.employeeId);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    const filePath = path.join(process.cwd(), 'uploads', 'employees', req.params.employeeId, doc.filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found on server' });
    res.download(filePath, doc.originalName);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Delete document
router.delete('/:employeeId/:docId', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const [doc] = await req.db.$queryRawUnsafe(`SELECT * FROM EmployeeDocument WHERE id=? AND employeeId=?`, req.params.docId, req.params.employeeId);
    if (doc) {
      const filePath = path.join(process.cwd(), 'uploads', 'employees', req.params.employeeId, doc.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      await req.db.$executeRawUnsafe(`DELETE FROM EmployeeDocument WHERE id=?`, doc.id);
    }
    res.json({ ok: true });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
