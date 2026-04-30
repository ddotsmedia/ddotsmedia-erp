const jwt = require('jsonwebtoken');
const { getCompanyDB } = require('../services/multidb');
const SECRET = process.env.JWT_SECRET || 'ddotsmedia-erp-secret-2026';

module.exports = function auth(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    if (decoded.companySlug) req.db = getCompanyDB(decoded.companySlug);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};
