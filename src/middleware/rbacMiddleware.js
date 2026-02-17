const { AppError } = require('../utils/errors');

const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Unauthorized', 401));
  }
  if (!roles.includes(req.user.role)) {
    return next(new AppError('Forbidden', 403));
  }
  return next();
};

module.exports = allowRoles;
