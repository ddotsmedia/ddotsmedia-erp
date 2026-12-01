const jwt = require('jsonwebtoken');
const DEMO_SLUG = 'demo-company';
const ALLOWED = ['/login', '/demo-login', '/logout', '/check-duplicate', '/credit-check', '/sync-all'];

// Blocks writes for demo sessions. Reads the token itself, since it runs before per-route auth.
module.exports = function (req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  if (ALLOWED.some(p => req.path.includes(p))) return next();
  const header = req.headers['authorization'] || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    if (user.isDemo || user.companySlug === DEMO_SLUG) {
      return res.status(403).json({ error: 'Demo mode is read-only', demoMode: true });
    }
  } catch { /* no or invalid token: auth route will reject it */ }
  next();
};
