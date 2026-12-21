
const GymMember = require('../models/GymMember');
const userModel = require('../models/userModel');
const {
  getMembershipExpiry,
  isMembershipActive
} = require('../utils/membership');

const serializeMember = (member, includePhone) => {
  const data = member.toObject();
  data.tanggalExp = data.tanggalExp ||
    getMembershipExpiry(data.tanggalDaftar, data.jenisMembership);
  data.aktif = isMembershipActive(data);

  if (!includePhone) delete data.noHp;
  return data;
};

// GET semua anggota
exports.getAll = async (req, res, next) => {
  try {
    const members = await GymMember.find().sort({ id: 1 });
    res.json(members.map((member) =>
      serializeMember(member, req.user.role === 'owner')
    ));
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

    res.json(serializeMember(member, true));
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

    if (
      typeof nama !== 'string' || !nama.trim() ||
      typeof noHp !== 'string' || !noHp.trim() ||
      !jenisMembership || !tanggalDaftar
    ) {
      return res.status(400).json({
        message: 'Semua data wajib diisi'
      });
    }

    if (!/^08\d{8,13}$/.test(noHp.trim())) {
      return res.status(400).json({
        message: 'Nomor HP harus diawali 08 dan berisi 10–15 digit.'
      });
    }

    const noHpAda = await GymMember.findOne({ noHp: noHp.trim() });

    if (noHpAda) {
      return res.status(409).json({
        message: 'Nomor HP sudah terdaftar'
      });
    }

    const lastMember = await GymMember.findOne().sort({ id: -1 }).select('id');

    const member = await GymMember.create({
      id: (lastMember?.id || 0) + 1,
      nama: nama.trim(),
      noHp: noHp.trim(),
      jenisMembership,
      tanggalDaftar,
      tanggalExp: getMembershipExpiry(tanggalDaftar, jenisMembership),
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

    let updatedNoHp;
    if (req.body.noHp !== undefined) {
      if (
        typeof req.body.noHp !== 'string' ||
        !/^08\d{8,13}$/.test(req.body.noHp.trim())
      ) {
        return res.status(400).json({
          message: 'Nomor HP harus diawali 08 dan berisi 10–15 digit.'
        });
      }
      updatedNoHp = req.body.noHp.trim();
      const noHpAda = await GymMember.findOne({
        noHp: updatedNoHp,
        id: { $ne: Number(req.params.id) }
      });

      if (noHpAda) {
        return res.status(409).json({
          message: 'Nomor hp sudah digunakan'
        });
      }
    }

    if (req.body.nama !== undefined) {
      if (typeof req.body.nama !== 'string' || !req.body.nama.trim()) {
        return res.status(400).json({ message: 'Nama anggota tidak valid.' });
      }
      member.nama = req.body.nama.trim();
    }
    if (updatedNoHp !== undefined) member.noHp = updatedNoHp;
    if (req.body.jenisMembership !== undefined) {
      member.jenisMembership = req.body.jenisMembership;
    }
    if (req.body.tanggalDaftar !== undefined) {
      member.tanggalDaftar = req.body.tanggalDaftar;
    }
    if (req.body.aktif !== undefined) member.aktif = req.body.aktif;
    member.tanggalExp = getMembershipExpiry(
      member.tanggalDaftar,
      member.jenisMembership
    );
    await member.save();

    res.json(serializeMember(member, true));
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

    await userModel.unlinkGymMember(member._id);

    res.json({
      message: 'Anggota berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
};
