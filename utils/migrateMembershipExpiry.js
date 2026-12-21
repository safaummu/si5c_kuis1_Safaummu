const GymMember = require('../models/GymMember');
const { getMembershipExpiry } = require('./membership');

const migrateMembershipExpiry = async () => {
  const members = await GymMember.find({
    $or: [
      { tanggalExp: { $exists: false } },
      { tanggalExp: null },
      { tanggalExp: '' }
    ]
  }).select('_id tanggalDaftar jenisMembership');

  if (members.length === 0) return;

  await GymMember.bulkWrite(members.map((member) => ({
    updateOne: {
      filter: { _id: member._id },
      update: {
        $set: {
          tanggalExp: getMembershipExpiry(
            member.tanggalDaftar,
            member.jenisMembership
          )
        }
      }
    }
  })));
};

module.exports = migrateMembershipExpiry;
