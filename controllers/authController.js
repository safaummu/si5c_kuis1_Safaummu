const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { errorHttp } = require('../middlewares/errorHandler');

// REGISTER
exports.register = async (req, res, next) => {
  try {
    const { nama, email, password, alamat } = req.body;

    if (!nama || !email || !password) {
      return next(
        errorHttp(400, 'Nama, email, dan password wajib diisi')
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return next(errorHttp(400, 'Format email tidak valid'));
    }

    if (password.length < 8) {
      return next(
        errorHttp(400, 'Password minimal 8 karakter')
      );
    }

    if (await userModel.findByEmail(email)) {
      return next(errorHttp(409, 'Email sudah terdaftar'));
    }

    const user = await userModel.create({
      nama,
      email,
      password,
      alamat
    });

    res.status(201).json({
      message: 'Registrasi berhasil',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN
const login = (expectedRole) => async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(
        errorHttp(400, 'Email dan password wajib diisi')
      );
    }

    const user = await userModel.findByEmail(email);

    if (!user || !(await userModel.verifyPassword(user, password))) {
      return next(
        errorHttp(401, 'Email atau password salah')
      );
    }

    if (user.role !== expectedRole) {
      return next(errorHttp(
        403,
        expectedRole === 'owner'
          ? 'Akun ini bukan akun pemilik. Gunakan halaman masuk anggota.'
          : 'Akun ini bukan akun anggota. Gunakan halaman masuk pemilik.'
      ));
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d'
      }
    );

    res.json({
      message: 'Login berhasil',
      token,
      user: userModel.publicUser(user)
    });
  } catch (error) {
    next(error);
  }
};

exports.loginOwner = login('owner');
exports.loginMember = login('member');

// PROFIL PENGGUNA
exports.me = (req, res) => {
  res.json({
    message: 'Data pengguna berhasil diambil',
    data: userModel.publicUser(req.user)
  });
};
