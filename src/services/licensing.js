const crypto = require('crypto');
const SECRET = process.env.LICENSE_SECRET || 'ddotsmedia-license-key-2026';

// ── License key format: DDOTS-XXXX-XXXX-XXXX-XXXX ────────────────────────────
function generateLicenseKey() {
  const seg = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  return `DDOTS-${seg()}-${seg()}-${seg()}-${seg()}`;
}

// ── Sign license payload → tamper-proof token ─────────────────────────────────
function signLicense(payload) {
  const data = JSON.stringify(payload);
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('hex').substring(0, 16);
  return Buffer.from(data).toString('base64') + '.' + sig;
}

// ── Verify and decode license token ──────────────────────────────────────────
function verifyLicense(token) {
  try {
    const [b64, sig] = token.split('.');
    const data = Buffer.from(b64, 'base64').toString();
    const expected = crypto.createHmac('sha256', SECRET).update(data).digest('hex').substring(0, 16);
    if (sig !== expected) return { valid: false, reason: 'Invalid signature' };
    const payload = JSON.parse(data);
    // Check expiry
    if (payload.expiresAt && new Date(payload.expiresAt) < new Date()) {
      return { valid: false, reason: 'License expired', payload };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false, reason: 'Malformed license' };
  }
}

// ── Check feature access by plan ──────────────────────────────────────────────
const PLAN_FEATURES = {
  trial: {
    maxUsers: 2, maxCustomers: 50, maxInvoices: 100,
    modules: ['dashboard','customers','invoices','products'],
    aiEnabled: false, label: 'Trial'
  },
  standard: {
    maxUsers: 5, maxCustomers: 500, maxInvoices: 1000,
    modules: ['dashboard','customers','invoices','products','suppliers','expenses','pdc','petty-cash','vat'],
    aiEnabled: false, label: 'Standard'
  },
  pro: {
    maxUsers: 20, maxCustomers: 5000, maxInvoices: 999999,
    modules: ['dashboard','customers','invoices','products','suppliers','expenses','pdc','petty-cash','vat','employees','salary','lpo','ai-chat'],
    aiEnabled: true, label: 'Pro'
  },
  enterprise: {
    maxUsers: 999, maxCustomers: 999999, maxInvoices: 999999,
    modules: ['all'],
    aiEnabled: true, label: 'Enterprise'
  }
};

function getPlanFeatures(plan) {
  return PLAN_FEATURES[plan] || PLAN_FEATURES.standard;
}

function hasFeature(plan, feature) {
  const f = getPlanFeatures(plan);
  return f.modules.includes('all') || f.modules.includes(feature);
}

module.exports = { generateLicenseKey, signLicense, verifyLicense, getPlanFeatures, hasFeature, PLAN_FEATURES };
