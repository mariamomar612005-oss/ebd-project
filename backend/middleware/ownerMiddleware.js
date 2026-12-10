// Role checks. Use them after "protect", which sets req.user.

// Only venue managers (role "owner") can continue
exports.ownerOnly = (req, res, next) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ message: 'Only venue managers can do this' });
  }
  next();
};

// Only players can continue (venue managers cannot book or play)
exports.playerOnly = (req, res, next) => {
  if (req.user.role !== 'player') {
    return res.status(403).json({ message: 'Only players can do this' });
  }
  next();
};
