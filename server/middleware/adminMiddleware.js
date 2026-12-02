const adminOnly = (req, res, next) => {
  if (!req.user) {
    res.status(401);
    return next(new Error('Authentication required.'));
  }

  if (req.user.role !== 'admin') {
    res.status(403);
    return next(new Error('Access denied. Administrator privileges required.'));
  }

  return next();
};

module.exports = { adminOnly };
