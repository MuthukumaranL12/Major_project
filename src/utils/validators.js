const sanitizeFilename = require('sanitize-filename');
const { AppError } = require('./errors');

const allowedUploadMimes = [
  'image/jpeg',
  'image/png',
  'application/pdf'
];

const sanitizeSafeFilename = (filename) => {
  const cleaned = sanitizeFilename(filename || '').replace(/\s+/g, '_');
  if (!cleaned) {
    throw new AppError('Invalid filename', 400);
  }
  return cleaned;
};

const validateFile = (file, maxBytes) => {
  if (!file) {
    throw new AppError('File is required', 400);
  }
  if (!allowedUploadMimes.includes(file.mimetype)) {
    throw new AppError('Invalid file type. Only jpg, png, pdf are allowed', 400);
  }
  if (file.size > maxBytes) {
    throw new AppError('File too large', 400);
  }
};

module.exports = {
  allowedUploadMimes,
  sanitizeSafeFilename,
  validateFile
};
