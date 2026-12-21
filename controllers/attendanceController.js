const Attendance = require('../models/Attendance');
const GymMember = require('../models/GymMember');
const {
  todayDate,
  getMembershipExpiry,
  isMembershipActive
} = require('../utils/membership');
const { errorHttp } = require('../middlewares/errorHandler');

const getLinkedMember = async (user) => {
  if (!user.gymMemberId) {
    throw errorHttp(
      409,
      'Akun belum terhubung dengan data member. Hubungkan akun terlebih dahulu.'
    );
  }

  const member = await GymMember.findById(user.gymMemberId);
  if (!member) {
    throw errorHttp(404, 'Data member untuk akun ini tidak ditemukan.');
  }

  return member;
};

exports.getMine = async (req, res, next) => {
  try {
    const member = await getLinkedMember(req.user);
    const attendances = await Attendance.find({ memberId: member._id })
      .sort({ tanggalAbsen: -1, requestedAt: -1 });
    const tanggalExp = member.tanggalExp ||
      getMembershipExpiry(member.tanggalDaftar, member.jenisMembership);

    res.json({
      member: {
        id: member.id,
        nama: member.nama,
        jenisMembership: member.jenisMembership,
        tanggalDaftar: member.tanggalDaftar,
        tanggalExp,
        aktif: isMembershipActive(member)
      },
      summary: {
        total: attendances.filter((item) => item.status === 'approved').length,
        points: attendances.filter((item) => item.status === 'approved').length,
        pending: attendances.filter((item) => item.status === 'pending').length,
        rejected: attendances.filter((item) => item.status === 'rejected').length
      },
      attendances
    });
  } catch (error) {
    next(error);
  }
};

exports.requestAttendance = async (req, res, next) => {
  try {
    const member = await getLinkedMember(req.user);
    const today = todayDate();

    if (member.tanggalDaftar > today) {
      return next(errorHttp(
        403,
        `Membership baru dimulai tanggal ${member.tanggalDaftar}. Pengajuan kehadiran belum bisa dilakukan.`
      ));
    }

    if (!isMembershipActive(member, today)) {
      return next(errorHttp(
        403,
        'Membership sudah tidak aktif. Hubungi pemilik untuk memperpanjang membership.'
      ));
    }

    const attendance = await Attendance.create({
      memberId: member._id,
      tanggalAbsen: today
    });

    res.status(201).json({
      message: 'Pengajuan kehadiran dikirim dan menunggu verifikasi pemilik.',
      data: attendance
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(errorHttp(409, 'Pengajuan kehadiran hari ini sudah dibuat.'));
    }
    next(error);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const attendances = await Attendance.find()
      .sort({ status: 1, tanggalAbsen: -1, requestedAt: -1 })
      .populate('memberId', 'id nama');

    res.json(attendances);
  } catch (error) {
    next(error);
  }
};

exports.review = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return next(errorHttp(400, 'Status verifikasi harus approved atau rejected.'));
    }

    const attendance = await Attendance.findOneAndUpdate(
      { _id: req.params.id, status: 'pending' },
      {
        $set: {
          status,
          reviewedAt: new Date(),
          reviewedBy: req.user._id
        }
      },
      { new: true, runValidators: true }
    ).populate('memberId', 'id nama');

    if (!attendance) {
      const exists = await Attendance.exists({ _id: req.params.id });
      return next(errorHttp(
        exists ? 409 : 404,
        exists
          ? 'Pengajuan ini sudah diverifikasi.'
          : 'Pengajuan kehadiran tidak ditemukan.'
      ));
    }

    res.json({
      message: status === 'approved'
        ? 'Kehadiran berhasil disetujui.'
        : 'Pengajuan kehadiran ditolak.',
      data: attendance
    });
  } catch (error) {
    next(error);
  }
};
