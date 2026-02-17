const multer = require('multer');
const logger = require('../utils/logger');

const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 400;
      message = 'File too large';
    }
  }

  if (message === 'Blocked by CORS policy') {
    statusCode = 403;
  }

  logger.error({
    message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
    route: `${req.method} ${req.originalUrl}`,
    userId: req.user?.userId || null
  });

  res.status(statusCode).json({
    error: message,
    details: err.details || null
  });
};

module.exports = errorMiddleware;
