
const mongoose = require('mongoose');

const gymMemberSchema = new mongoose.Schema({
  id: {
    type: Number,
    unique: true
  },
  nama: {
    type: String,
    required: true
  },
  noHp: {
    type: String,
    required: true,
    unique: true
  },
  jenisMembership: {
    type: String,
    required: true,
    enum: ['harian', 'bulanan', 'tahunan']
  },
  tanggalDaftar: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/
  },
  tanggalExp: {
    type: String,
    match: /^\d{4}-\d{2}-\d{2}$/
  },
  aktif: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.models.GymMember ||
  mongoose.model('GymMember', gymMemberSchema, 'gymmembers');
