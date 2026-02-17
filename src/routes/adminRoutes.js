const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const allowRoles = require('../middleware/rbacMiddleware');
const { getAuditLogs } = require('../controllers/adminController');

const router = express.Router();

router.get('/audit-logs', authMiddleware, allowRoles('admin'), getAuditLogs);

module.exports = router;
