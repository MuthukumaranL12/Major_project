const express = require('express');
const { register, login } = require('../controllers/authController');
const audit = require('../middleware/auditMiddleware');

const router = express.Router();

router.post('/register', audit('REGISTER'), register);
router.post('/login', audit('LOGIN'), login);

module.exports = router;
