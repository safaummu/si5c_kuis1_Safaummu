
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Token tidak ditemukan'
    });
  }

  const token = authHeader.slice('Bearer '.length);
  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
  } catch (error) {
    return res.status(401).json({
      message: 'Token tidak valid atau sudah kedaluwarsa'
    });
  }

  try {
    const user = await userModel.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: 'Pengguna tidak ditemukan'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Akses ditolak untuk akun ini'
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};
