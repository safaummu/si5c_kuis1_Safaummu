
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Token tidak ditemukan'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = userModel.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: 'Pengguna tidak ditemukan'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Token tidak valid atau sudah kedaluwarsa'
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'HEII Kamu tidak punya akses'
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};
