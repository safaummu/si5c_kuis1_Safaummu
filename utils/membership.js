const formatDate = (date) => date.toISOString().slice(0, 10);

const todayDate = () => {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const invalidInput = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const getMembershipExpiry = (startDate, membershipType) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate || '')) {
    throw invalidInput('Tanggal pendaftaran harus berformat YYYY-MM-DD.');
  }

  const [year, month, day] = startDate.split('-').map(Number);
  const source = new Date(Date.UTC(year, month - 1, day));
  if (formatDate(source) !== startDate) {
    throw invalidInput('Tanggal pendaftaran tidak valid.');
  }

  if (membershipType === 'harian') return startDate;

  const monthOffset = membershipType === 'bulanan' ? 1 : 12;
  if (membershipType !== 'bulanan' && membershipType !== 'tahunan') {
    throw invalidInput('Jenis membership tidak valid.');
  }

  const targetMonthIndex = month - 1 + monthOffset;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const targetMonth = (targetMonthIndex % 12) + 1;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();

  return formatDate(new Date(Date.UTC(
    targetYear,
    targetMonth - 1,
    Math.min(day, lastDay)
  )));
};

const isMembershipActive = (member, date = todayDate()) => {
  const expiry = member.tanggalExp ||
    getMembershipExpiry(member.tanggalDaftar, member.jenisMembership);
  return Boolean(member.aktif) &&
    member.tanggalDaftar <= date &&
    expiry >= date;
};

module.exports = {
  todayDate,
  getMembershipExpiry,
  isMembershipActive
};
