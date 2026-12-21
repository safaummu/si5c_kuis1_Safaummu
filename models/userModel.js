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
  gymMemberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GymMember',
    unique: true,
    sparse: true
  },
  role: {
    type: String,
    enum: ['owner', 'member'],
    default: 'member'
  }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema, 'users');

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
    alamat: data.alamat || {},
    gymMemberId: data.gymMemberId
  });

  return publicUser(user);
};

const ensureOwner = async () => {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL dan ADMIN_PASSWORD wajib diatur untuk akun pemilik.');
  }

  await User.updateMany(
    { role: { $nin: ['owner', 'member'] } },
    { $set: { role: 'member' } }
  );

  const owner = await User.findOne({ email });
  if (owner) {
    if (owner.role !== 'owner') {
      owner.role = 'owner';
      await owner.save();
    }
    return;
  }

  await User.create({
    nama: process.env.ADMIN_NAME || 'Pemilik',
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'owner'
  });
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
    role: user.role,
    gymMemberId: user.gymMemberId?.toString() || null
  };
};

const findByGymMemberId = (gymMemberId) => User.findOne({ gymMemberId });
const unlinkGymMember = (gymMemberId) =>
  User.updateOne({ gymMemberId }, { $unset: { gymMemberId: 1 } });

module.exports = {
  findByEmail,
  findById,
  findByGymMemberId,
  create,
  ensureOwner,
  verifyPassword,
  publicUser,
  unlinkGymMember
};
