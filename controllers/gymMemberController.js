
const GymMember = require('../models/GymMember');

// GET semua anggota
exports.getAll = async (req, res, next) => {
  try {
    const members = await GymMember.find().sort({ id: 1 });
    res.json(members);
  } catch (error) {
    next(error);
  }
};

// GET anggota berdasarkan ID
exports.getById = async (req, res, next) => {
  try {
    const member = await GymMember.findOne({
      id: req.params.id
    });

    if (!member) {
      return res.status(404).json({
        message: 'Anggota tidak ditemukan'
      });
    }

    res.json(member);
  } catch (error) {
    next(error);
  }
};

// POST tambah anggota
exports.create = async (req, res, next) => {
  try {
    const {
      nama,
      noHp,
      jenisMembership,
      tanggalDaftar,
      aktif
    } = req.body;

    if (!nama || !noHp || !jenisMembership || !tanggalDaftar) {
      return res.status(400).json({
        message: 'Semua data wajib diisi'
      });
    }

    const noHpAda = await GymMember.findOne({ noHp });

    if (noHpAda) {
      return res.status(409).json({
        message: 'Nomor HP sudah terdaftar'
      });
    }

    const lastMember = await GymMember.findOne().sort({ id: -1 }).select('id');

    const member = await GymMember.create({
      id: (lastMember?.id || 0) + 1,
      nama,
      noHp,
      jenisMembership,
      tanggalDaftar,
      aktif: aktif === undefined ? true : aktif
    });

    res.status(201).json(member);
  } catch (error) {
    next(error);
  }
};

// PUT edit anggota
exports.update = async (req, res, next) => {
  try {
    const member = await GymMember.findOne({
      id: req.params.id
    });

    if (!member) {
      return res.status(404).json({
        message: 'Anggota tidak ditemukan'
      });
    }

    if (req.body.noHp) {
      const noHpAda = await GymMember.findOne({
        noHp: req.body.noHp,
        id: { $ne: Number(req.params.id) }
      });

      if (noHpAda) {
        return res.status(409).json({
          message: 'Nomor hp sudah digunakan'
        });
      }
    }

    Object.assign(member, req.body);
    await member.save();

    res.json(member);
  } catch (error) {
    next(error);
  }
};

// DELETE anggota
exports.remove = async (req, res, next) => {
  try {
    const member = await GymMember.findOneAndDelete({
      id: req.params.id
    });

    if (!member) {
      return res.status(404).json({
        message: 'Anggota tidak ditemukan'
      });
    }

    res.json({
      message: 'Anggota berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
};
