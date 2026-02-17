const express = require('express');
const upload = require('../middleware/uploadMiddleware');
const authMiddleware = require('../middleware/authMiddleware');
const allowRoles = require('../middleware/rbacMiddleware');
const audit = require('../middleware/auditMiddleware');
const { uploadDocument } = require('../controllers/documentController');

const router = express.Router();

router.post(
  '/upload-document',
  authMiddleware,
  allowRoles('user', 'admin', 'institution'),
  audit('UPLOAD_DOCUMENT'),
  upload.single('document'),
  uploadDocument
);

module.exports = router;
