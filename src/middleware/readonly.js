module.exports = function(req, res, next) {
  if (req.user && req.user.isDemo && ['POST','PUT','PATCH','DELETE'].includes(req.method)) {
    const allowed = ['/login','/logout','/check-duplicate','/credit-check','/sync-all'];
    if (!allowed.some(p => req.path.includes(p))) {
      return res.status(403).json({ error: 'Demo mode is read-only', demoMode: true });
    }
  }
  next();
};
