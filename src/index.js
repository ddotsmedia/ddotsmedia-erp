require('dotenv').config();
if (!process.env.JWT_SECRET) { console.error('JWT_SECRET missing'); process.exit(1); }
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const rateLimit = require('express-rate-limit');
const { initMasterDB } = require('./services/multidb');

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5050;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15*60*1000, max: 2000 }));

app.use('/api', require('./middleware/readonly'));
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/companies',  require('./routes/companies'));
app.use('/api/dashboard',  require('./routes/dashboard'));
app.use('/api/customers',  require('./routes/customers'));
app.use('/api/suppliers',  require('./routes/suppliers'));
app.use('/api/products',   require('./routes/products'));
app.use('/api/invoices',   require('./routes/invoices'));
app.use('/api/bills',      require('./routes/bills'));
app.use('/api/payments',   require('./routes/payments'));
app.use('/api/employees',  require('./routes/employees'));
app.use('/api/salary',     require('./routes/salary'));
app.use('/api/hr-docs',    require('./routes/hr_docs'));
app.use('/api/pdc',        require('./routes/pdc'));
app.use('/api/expenses',   require('./routes/expenses'));
app.use('/api/vat',        require('./routes/vat'));
app.use('/api/lpo',        require('./routes/lpo'));
app.use('/api/petty-cash', require('./routes/petty_cash'));
app.use('/api/ai',         require('./routes/ai'));
app.use('/api/reports',     require('./routes/reports'));
app.use('/api/crm',         require('./routes/crm'));
app.use('/api/settings-co', require('./routes/settings'));
app.use('/api/accounts',    require('./routes/accounts'));
app.use('/api/hr-advanced',  require('./routes/hr_advanced'));
app.use('/api/inventory',    require('./routes/inventory'));
app.use('/api/warehouse',    require('./routes/warehouse'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/finance-adv',  require('./routes/finance_advanced'));
app.use('/api/projects',     require('./routes/projects'));
app.use('/api/tasks',        require('./routes/tasks'));
app.use('/api/assets',       require('./routes/assets'));
app.use('/api/logistics',    require('./routes/logistics'));
app.use('/api/logistics',    require('./routes/logistics_ext'));
app.use('/api/pdf',          require('./routes/pdf'));
app.use('/api/crm-adv',      require('./routes/crm_advanced'));
app.use('/api/hr-perf',      require('./routes/hr_performance'));
app.use('/api/inv-adv',      require('./routes/inventory_advanced'));
app.use('/api/hr-lifecycle', require('./routes/hr_lifecycle'));
app.use('/api/export',       require('./routes/export'));
app.use('/api/email',        require('./routes/email'));
app.use('/api/contracts',    require('./routes/contracts'));
app.use('/api/emp-docs',     require('./routes/employee_docs'));
app.use('/api/settings',     require('./routes/settings'));
app.use('/api/import',       require('./routes/import'));
app.use('/api/crm-lifecycle',require('./routes/crm_lifecycle'));
app.use('/api/licensing',  require('./routes/licensing'));

app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Serve uploaded files
app.use('/uploads', require('express').static(path.join(__dirname, '..', 'uploads')));

const clientBuild = path.join(__dirname, '..', 'client', 'build');
if (fs.existsSync(path.join(clientBuild, 'index.html'))) {
  app.use(express.static(clientBuild));
  app.get('*', (_req, res) => res.sendFile(path.join(clientBuild, 'index.html')));
} else {
  app.get('*', (_req, res) => res.send(`<html><body style="background:#0f172a;color:#e2e8f0;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="text-align:center"><h2 style="color:#14B8A6">DdotsMedia ERP</h2><p>Run BUILD_CLIENT.bat then restart START.bat</p></div></body></html>`));
}

async function start() {
  const { checkForUpdates, getCurrentVersion } = require('./services/updater');
  console.log(`Starting DdotsMedia ERP v${getCurrentVersion()}`);
  setTimeout(checkForUpdates, 3000); // check after 3s so server starts fast
  await initMasterDB();
  const { getMasterDB } = require('./services/multidb');
  const bcrypt = require('bcryptjs');
  const { v4: uuid } = require('uuid');
  const db = getMasterDB();
  const admins = await db.$queryRawUnsafe(`SELECT id FROM SuperAdmin LIMIT 1`);
  if (!admins.length) {
    const hash = await bcrypt.hash('SuperAdmin@123', 10);
    await db.$executeRawUnsafe(`INSERT INTO SuperAdmin (id,name,email,password) VALUES (?,?,?,?)`, uuid(),'Super Admin','superadmin@ddotsmedia.com',hash);
    console.log('✅ Super Admin: superadmin@ddotsmedia.com / SuperAdmin@123');
  }
  const HOST = '0.0.0.0';
  app.listen(PORT, HOST, () => {
    console.log(`✅ DdotsMedia ERP → http://${HOST}:${PORT}`);
    if (process.env.NODE_ENV === 'production') console.log('   Running in PRODUCTION mode');
  });
}
start().catch(console.error);
