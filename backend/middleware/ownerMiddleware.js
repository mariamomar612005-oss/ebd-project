// Only venue managers (role "owner") can continue.
// Use it after "protect", which sets req.user.
exports.ownerOnly = (req, res, next) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ message: 'Only venue managers can do this' });
  }
  next();
};
