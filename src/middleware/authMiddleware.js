const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { AppError } = require('../utils/errors');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return next(new AppError('Unauthorized', 401));

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = {
      userId: decoded.sub,
      role: decoded.role,
      email: decoded.email
    };
    return next();
  } catch (err) {
    return next(new AppError('Invalid or expired token', 401));
  }
};

module.exports = authMiddleware;
