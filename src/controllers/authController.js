const { registerUser, loginUser } = require('../services/authService');
const { AppError } = require('../utils/errors');

const register = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const user = await registerUser({ email, password, role });
    return res.status(201).json({
      message: 'User registered successfully',
      user
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const data = await loginUser({ email, password });
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  register,
  login
};
