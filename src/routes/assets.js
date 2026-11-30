const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuid } = require('uuid');

async function ensureTables(db) {
  await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS FixedAsset (
    id TEXT PRIMARY KEY, code TEXT UNIQUE, name TEXT NOT NULL, category TEXT,
    brand TEXT, model TEXT, serialNumber TEXT, location TEXT, assignedTo TEXT,
    status TEXT DEFAULT 'active', purchaseDate TEXT, purchasePrice REAL DEFAULT 0,
    salvageValue REAL DEFAULT 0, usefulLifeYears REAL DEFAULT 5, warrantyExpiry TEXT,
    createdAt TEXT DEFAULT (datetime('now')))`);
}

const FIELDS = ['name','category','brand','model','serialNumber','location','assignedTo','status',
  'purchaseDate','purchasePrice','salvageValue','usefulLifeYears','warrantyExpiry'];

function pick(body, fields) {
  const out = {};
  for (const f of fields) if (body[f] !== undefined) out[f] = body[f];
  return out;
}

// Straight-line depreciation, calculated on read (no stored schedule).
function withDepreciation(a) {
  const cost = Number(a.purchasePrice) || 0;
  const salvage = Number(a.salvageValue) || 0;
  const life = Number(a.usefulLifeYears) || 0;
  let accumulated = 0;
  if (a.purchaseDate && life > 0 && cost > salvage) {
    const years = Math.max(0, (Date.now() - new Date(a.purchaseDate).getTime()) / (365.25 * 86400000));
    accumulated = Math.min(years / life, 1) * (cost - salvage);
  }
  return { ...a, accumulatedDepreciation: Math.round(accumulated * 100) / 100,
    currentValue: Math.round((cost - accumulated) * 100) / 100 };
}

router.get('/', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const rows = await req.db.$queryRawUnsafe(`SELECT * FROM FixedAsset ORDER BY createdAt DESC`);
    res.json(rows.map(withDepreciation));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/depreciation/schedule', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const rows = await req.db.$queryRawUnsafe(`SELECT * FROM FixedAsset ORDER BY purchaseDate`);
    res.json(rows.map(withDepreciation).map(a => ({
      id: a.id, code: a.code, name: a.name, purchasePrice: a.purchasePrice,
      accumulatedDepreciation: a.accumulatedDepreciation, currentValue: a.currentValue,
      annualCharge: a.usefulLifeYears > 0 ? Math.round(((a.purchasePrice - (a.salvageValue || 0)) / a.usefulLifeYears) * 100) / 100 : 0,
    })));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, FIELDS);
    if (!d.name) return res.status(400).json({ error: 'Asset name is required' });
    const [cnt] = await req.db.$queryRawUnsafe(`SELECT COUNT(*) AS n FROM FixedAsset`);
    const code = `FA-${String((cnt.n || 0) + 1).padStart(4, '0')}`;
    const id = uuid();
    await req.db.$executeRawUnsafe(
      `INSERT INTO FixedAsset (id,code,name,category,brand,model,serialNumber,location,assignedTo,status,purchaseDate,purchasePrice,salvageValue,usefulLifeYears,warrantyExpiry) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      id, code, d.name, d.category || null, d.brand || null, d.model || null, d.serialNumber || null,
      d.location || null, d.assignedTo || null, d.status || 'active', d.purchaseDate || null,
      Number(d.purchasePrice) || 0, Number(d.salvageValue) || 0, Number(d.usefulLifeYears) || 5,
      d.warrantyExpiry || null);
    res.json({ id, code });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    await ensureTables(req.db);
    const d = pick(req.body, FIELDS);
    const keys = Object.keys(d);
    if (!keys.length) return res.json({ ok: true });
    await req.db.$executeRawUnsafe(`UPDATE FixedAsset SET ${keys.map(k => `${k}=?`).join(',')} WHERE id=?`, ...keys.map(k => d[k]), req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
