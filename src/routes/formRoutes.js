const express = require('express');
const upload = require('../middleware/uploadMiddleware');
const authMiddleware = require('../middleware/authMiddleware');
const allowRoles = require('../middleware/rbacMiddleware');
const audit = require('../middleware/auditMiddleware');
const { uploadForm } = require('../controllers/formController');

const router = express.Router();

router.post(
  '/upload-form',
  authMiddleware,
  allowRoles('user', 'admin', 'institution'),
  audit('UPLOAD_FORM'),
  upload.single('form'),
  uploadForm
);

module.exports = router;
