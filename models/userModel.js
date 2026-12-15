const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nama: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  alamat: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);

const findByEmail = (email) => {
  if (!email) return null;
  return User.findOne({ email: email.toLowerCase().trim() });
};

const findById = (id) => User.findById(id);

const create = async (data) => {
  const user = await User.create({
    nama: data.nama,
    email: data.email,
    passwordHash: await bcrypt.hash(data.password, 10),
    alamat: data.alamat || {}
  });

  return publicUser(user);
};

const verifyPassword = (user, password) => {
  return bcrypt.compare(password, user.passwordHash);
};

const publicUser = (user) => {
  if (!user) return null;
  return {
    id: user._id.toString(),
    nama: user.nama,
    email: user.email,
    alamat: user.alamat,
    role: user.role
  };
};

module.exports = {
  findByEmail,
  findById,
  create,
  verifyPassword,
  publicUser
};
