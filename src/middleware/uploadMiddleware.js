const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const env = require('../config/env');
const { AppError } = require('../utils/errors');
const { sanitizeSafeFilename, allowedUploadMimes } = require('../utils/validators');

const tempDir = path.resolve(process.cwd(), 'uploads', 'temp');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, tempDir),
  filename: (req, file, cb) => {
    const safe = sanitizeSafeFilename(file.originalname);
    cb(null, `${uuidv4()}_${safe}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (!allowedUploadMimes.includes(file.mimetype)) {
    return cb(new AppError('Invalid file type. Only jpg, png, pdf are allowed', 400));
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.uploadMaxBytes
  }
});

module.exports = upload;
