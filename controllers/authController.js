const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const GymMember = require('../models/GymMember');
const { errorHttp } = require('../middlewares/errorHandler');

// REGISTER
exports.register = async (req, res, next) => {
  try {
    const { nama, noHp, email, password, alamat } = req.body;

    if (
      typeof nama !== 'string' || !nama.trim() ||
      typeof noHp !== 'string' || !noHp.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password
    ) {
      return next(
        errorHttp(400, 'Nama, nomor HP, email, dan password wajib diisi')
      );
    }

    if (!/^08\d{8,13}$/.test(noHp.trim())) {
      return next(errorHttp(400, 'Nomor HP harus diawali 08 dan berisi 10–15 digit.'));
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

    const member = await GymMember.findOne({ noHp: noHp.trim() });
    if (
      !member ||
      member.nama.trim().toLowerCase() !== nama.trim().toLowerCase()
    ) {
      return next(errorHttp(
        400,
        'Nama dan nomor HP harus sesuai dengan data yang didaftarkan pemilik.'
      ));
    }

    if (await userModel.findByGymMemberId(member._id)) {
      return next(errorHttp(409, 'Data anggota ini sudah terhubung ke akun.'));
    }

    const user = await userModel.create({
      nama: nama.trim(),
      email,
      password,
      alamat,
      gymMemberId: member._id
    });

    res.status(201).json({
      message: 'Registrasi berhasil',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

exports.linkMember = async (req, res, next) => {
  try {
    const { nama, noHp } = req.body;

    if (req.user.gymMemberId) {
      return next(errorHttp(409, 'Akun ini sudah terhubung dengan data anggota.'));
    }

    if (
      typeof nama !== 'string' || !nama.trim() ||
      typeof noHp !== 'string' || !noHp.trim()
    ) {
      return next(errorHttp(400, 'Nama dan nomor HP wajib diisi.'));
    }

    const member = await GymMember.findOne({ noHp: noHp.trim() });
    if (
      !member ||
      member.nama.trim().toLowerCase() !== nama.trim().toLowerCase()
    ) {
      return next(errorHttp(
        400,
        'Nama dan nomor HP harus sesuai dengan data yang didaftarkan pemilik.'
      ));
    }

    if (await userModel.findByGymMemberId(member._id)) {
      return next(errorHttp(409, 'Data anggota ini sudah terhubung ke akun lain.'));
    }

    req.user.gymMemberId = member._id;
    await req.user.save();

    res.json({
      message: 'Akun berhasil dihubungkan dengan data anggota.',
      data: userModel.publicUser(req.user)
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
