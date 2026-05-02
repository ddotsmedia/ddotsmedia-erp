require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const path    = require('path');
const fs      = require('fs');

const app  = express();
const PORT = process.env.ADMIN_PORT || 5051;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));

// ── Reuse all existing API routes ─────────────────────────────────────────────
app.use('/api/auth',      require('../src/routes/auth'));
app.use('/api/companies', require('../src/routes/companies'));
app.use('/api/licensing', require('../src/routes/licensing'));

app.get('/api/health', (_req, res) => res.json({ ok: true, portal: 'admin' }));

// ── Serve admin portal build ───────────────────────────────────────────────────
const adminBuild = path.join(__dirname, 'build');
if (fs.existsSync(path.join(adminBuild, 'index.html'))) {
  app.use(express.static(adminBuild));
  app.get('*', (_req, res) => res.sendFile(path.join(adminBuild, 'index.html')));
} else {
  app.get('*', (_req, res) => res.send(`
    <html><body style="background:#0f172a;color:#e2e8f0;font-family:sans-serif;
      display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
      <div style="text-align:center">
        <h2 style="color:#14B8A6">DdotsMedia ERP — Admin Portal</h2>
        <p style="color:#64748b">Run BUILD_ADMIN.bat to build the admin portal</p>
      </div>
    </body></html>
  `));
}

const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
app.listen(PORT, HOST, () => {
  console.log(`✅ Admin Portal → http://127.0.0.1:${PORT}`);
});
