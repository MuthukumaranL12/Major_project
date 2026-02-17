const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const allowRoles = require('../middleware/rbacMiddleware');
const { getMyProfile } = require('../controllers/profileController');

const router = express.Router();

router.get('/me', authMiddleware, allowRoles('user', 'admin', 'institution'), getMyProfile);

module.exports = router;
