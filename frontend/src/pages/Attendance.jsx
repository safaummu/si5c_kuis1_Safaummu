import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../useAuth';

const todayJakarta = () => {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const formatDate = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(`${date}T00:00:00Z`));
};

const statusLabel = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak'
};

const getMonthlyAttendance = (attendances) => {
  const [year, month] = todayJakarta().split('-').map(Number);
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (5 - index), 1));
    const key = date.toISOString().slice(0, 7);
    return {
      key,
      label: new Intl.DateTimeFormat('id-ID', {
        month: 'short',
        timeZone: 'UTC'
      }).format(date),
      count: attendances.filter((item) =>
        item.status === 'approved' && item.tanggalAbsen.startsWith(key)
      ).length
    };
  });
};

function MemberAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [linkRequired, setLinkRequired] = useState(false);
  const [linkForm, setLinkForm] = useState({ nama: '', noHp: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [linking, setLinking] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;

    api.get('/attendance/mine')
      .then((response) => {
        if (active) setData(response.data);
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.response?.status === 409) {
          setLinkRequired(true);
        } else {
          setError(
            requestError.response?.data?.message ||
            'Data kehadiran gagal dimuat.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const linkAccount = async (event) => {
    event.preventDefault();
    setError('');
    setLinking(true);

    try {
      await api.post('/auth/link-member', linkForm);
      setLinkRequired(false);
      const response = await api.get('/attendance/mine');
      setData(response.data);
      setNotice('Akun berhasil dihubungkan dengan data member.');
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.response?.data?.message ||
        'Akun gagal dihubungkan dengan data member.'
      );
    } finally {
      setLinking(false);
    }
  };

  const submitAttendance = async () => {
    setError('');
    setNotice('');
    setRequesting(true);

    try {
      const response = await api.post('/attendance');
      const latest = await api.get('/attendance/mine');
      setData(latest.data);
      setNotice(response.data.message);
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.response?.data?.message ||
        'Pengajuan kehadiran gagal dikirim.'
      );
    } finally {
      setRequesting(false);
    }
  };

  const refreshAttendance = async () => {
    setError('');
    setRefreshing(true);

    try {
      const response = await api.get('/attendance/mine');
      setData(response.data);
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.response?.data?.message ||
        'Grafik kehadiran gagal diperbarui.'
      );
    } finally {
      setRefreshing(false);
    }
  };

  const requestedToday = data?.attendances?.some(
    (attendance) => attendance.tanggalAbsen === todayJakarta()
  );
  const monthlyAttendance = data
    ? getMonthlyAttendance(data.attendances)
    : [];
  const highestMonthlyAttendance = Math.max(
    1,
    ...monthlyAttendance.map((item) => item.count)
  );

  if (loading) {
    return <main className="page-content"><p className="message">Memuat informasi kehadiran...</p></main>;
  }

  if (linkRequired) {
    return (
      <main className="page-content attendance-page">
        <section className="attendance-hero">
          <span className="section-label">KEANGGOTAAN</span>
          <h1>Hubungkan akun dengan data member</h1>
          <p>Masukkan nama lengkap dan nomor HP yang dicatat pemilik untuk mencocokkan profil. Nomor HP tidak digunakan pada absensi.</p>
        </section>
        <section className="form-card attendance-link-card">
          <h2>Verifikasi data member</h2>
          <form onSubmit={linkAccount}>
            <label htmlFor="link-nama">Nama sesuai data gym</label>
            <input
              id="link-nama"
              type="text"
              value={linkForm.nama}
              onChange={(event) => setLinkForm({ ...linkForm, nama: event.target.value })}
              autoComplete="name"
              required
            />
            <label htmlFor="link-noHp">Nomor HP terdaftar</label>
            <input
              id="link-noHp"
              type="tel"
              value={linkForm.noHp}
              onChange={(event) => setLinkForm({ ...linkForm, noHp: event.target.value })}
              inputMode="numeric"
              autoComplete="tel"
              required
            />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary" type="submit" disabled={linking}>
              {linking ? 'Menghubungkan...' : 'Hubungkan akun'}
            </button>
          </form>
        </section>
      </main>
    );
  }

  if (!data) {
    return <main className="page-content"><p className="message error" role="alert">{error}</p></main>;
  }

  return (
    <main className="page-content attendance-page">
      <section className="attendance-hero">
        <span className="section-label">RUANG ANGGOTA</span>
        <h1>Kehadiran saya</h1>
        <p>Ajukan kehadiran saat datang ke gym. Pengajuan akan tercatat setelah diverifikasi pemilik.</p>
      </section>

      <section className="member-plan-card">
        <div>
          <span className="plan-label">PROFIL MEMBERSHIP</span>
          <h2>{data.member.nama}</h2>
          <span className={`status ${data.member.aktif ? 'active-status' : 'inactive-status'}`}>
            {data.member.aktif ? 'Membership aktif' : 'Membership tidak aktif'}
          </span>
        </div>
        <div className="plan-detail">
          <span>Paket</span>
          <strong>{data.member.jenisMembership}</strong>
        </div>
        <div className="plan-detail">
          <span>Berlaku sampai</span>
          <strong>{formatDate(data.member.tanggalExp)}</strong>
        </div>
      </section>

      <section className="attendance-summary" aria-label="Statistik kehadiran">
        <article className="attendance-stat">
          <span>Poin member</span>
          <strong>{data.summary.points}</strong>
          <small>1 poin untuk tiap absen disetujui</small>
        </article>
        <article className="attendance-stat">
          <span>Kehadiran disetujui</span>
          <strong>{data.summary.total}</strong>
          <small>Total kunjungan terverifikasi</small>
        </article>
        <article className="attendance-stat">
          <span>Menunggu verifikasi</span>
          <strong>{data.summary.pending}</strong>
          <small>Pengajuan dari kamu</small>
        </article>
        <article className="attendance-stat">
          <span>Ditolak</span>
          <strong>{data.summary.rejected}</strong>
          <small>Pengajuan tidak disetujui</small>
        </article>
      </section>

      <section className="attendance-section attendance-chart-section">
        <div className="section-heading">
          <div>
            <h2>Grafik kehadiran</h2>
            <p>Jumlah absen yang disetujui dalam 6 bulan terakhir.</p>
          </div>
          <button
            className="button button-secondary"
            type="button"
            onClick={refreshAttendance}
            disabled={refreshing}
          >
            {refreshing ? 'Memuat...' : 'Muat ulang'}
          </button>
        </div>
        <div
          className="attendance-chart"
          role="img"
          aria-label={`Grafik kehadiran per bulan: ${monthlyAttendance
            .map((item) => `${item.label} ${item.count}`)
            .join(', ')}`}
        >
          {monthlyAttendance.map((item) => (
            <div className="chart-column" key={item.key}>
              <span className="chart-count">{item.count}</span>
              <div className="chart-bar-track">
                <span
                  className="chart-bar"
                  style={{
                    height: `${item.count
                      ? Math.max(12, (item.count / highestMonthlyAttendance) * 112)
                      : 5}px`
                  }}
                />
              </div>
              <span className="chart-month">{item.label}</span>
            </div>
          ))}
        </div>
        <p className="chart-footnote">
          Kehadiran baru dihitung setelah disetujui pemilik.
        </p>
      </section>

      <section className="attendance-section">
        <div className="section-heading">
          <div>
            <h2>Riwayat kehadiran</h2>
            <p>Hanya kehadiran yang disetujui masuk ke statistik kunjungan.</p>
          </div>
          <button
            className="button button-primary attendance-submit"
            type="button"
            onClick={submitAttendance}
            disabled={requesting || requestedToday || !data.member.aktif}
          >
            {requesting
              ? 'Mengirim...'
              : requestedToday
                ? 'Sudah diajukan hari ini'
                : 'Ajukan kehadiran'}
          </button>
        </div>

        {notice && <p className="form-success" role="status">{notice}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="attendance-history">
          {data.attendances.length === 0 ? (
            <p className="empty-data">Belum ada riwayat. Ajukan kehadiran saat tiba di gym.</p>
          ) : data.attendances.map((attendance) => (
            <article className="attendance-history-row" key={attendance._id}>
              <div className="history-date-mark" aria-hidden="true">A</div>
              <div className="history-description">
                <strong>Kehadiran gym</strong>
                <span>{formatDate(attendance.tanggalAbsen)}</span>
              </div>
              <span className={`status attendance-status status-${attendance.status}`}>
                {statusLabel[attendance.status]}
              </span>
            </article>
          ))}
        </div>
      </section>
      <footer className="footer">Gym Members · Kehadiran anggota</footer>
    </main>
  );
}

function OwnerAttendance() {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;

    api.get('/attendance')
      .then((response) => {
        if (!active) return;
        const ordered = response.data.sort((a, b) => {
          if (a.status === 'pending' && b.status !== 'pending') return -1;
          if (a.status !== 'pending' && b.status === 'pending') return 1;
          return b.tanggalAbsen.localeCompare(a.tanggalAbsen);
        });
        setAttendances(ordered);
      })
      .catch((requestError) => {
        console.error(requestError);
        if (active) {
          setError(
            requestError.response?.data?.message ||
            'Pengajuan kehadiran gagal dimuat.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const reviewAttendance = async (attendance, status) => {
    setBusyId(attendance._id);
    setError('');

    try {
      const response = await api.patch(`/attendance/${attendance._id}`, { status });
      setAttendances((current) =>
        current.map((item) => item._id === attendance._id ? response.data.data : item)
      );
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.response?.data?.message ||
        'Status kehadiran gagal diperbarui.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = attendances.filter((item) => item.status === 'pending').length;
  const approvedCount = attendances.filter((item) => item.status === 'approved').length;

  return (
    <main className="page-content attendance-page">
      <section className="attendance-hero">
        <span className="section-label">PENGELOLAAN GYM</span>
        <h1>Verifikasi kehadiran</h1>
        <p>Tinjau pengajuan anggota dan setujui kehadiran yang sudah dikonfirmasi.</p>
      </section>

      <section className="attendance-summary owner-attendance-summary">
        <article className="attendance-stat">
          <span>Perlu ditinjau</span>
          <strong>{loading ? '—' : pendingCount}</strong>
          <small>Pengajuan menunggu verifikasi</small>
        </article>
        <article className="attendance-stat">
          <span>Disetujui</span>
          <strong>{loading ? '—' : approvedCount}</strong>
          <small>Kehadiran terverifikasi</small>
        </article>
        <article className="attendance-stat">
          <span>Total pengajuan</span>
          <strong>{loading ? '—' : attendances.length}</strong>
          <small>Seluruh riwayat kehadiran</small>
        </article>
      </section>

      <section className="attendance-section">
        <div className="section-heading">
          <div>
            <h2>Daftar pengajuan</h2>
            <p>{pendingCount ? `${pendingCount} pengajuan menunggu keputusan.` : 'Semua pengajuan terbaru.'}</p>
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nama anggota</th>
                <th>Tanggal hadir</th>
                <th>Diajukan</th>
                <th>Status</th>
                <th>Verifikasi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="empty-data" colSpan="5">Memuat pengajuan...</td></tr>
              ) : attendances.length === 0 ? (
                <tr><td className="empty-data" colSpan="5">Belum ada pengajuan kehadiran.</td></tr>
              ) : attendances.map((attendance) => (
                <tr key={attendance._id}>
                  <td className="member-name">{attendance.memberId?.nama || 'Data anggota tidak tersedia'}</td>
                  <td>{formatDate(attendance.tanggalAbsen)}</td>
                  <td>{new Intl.DateTimeFormat('id-ID', {
                    day: '2-digit', month: 'short', year: 'numeric'
                  }).format(new Date(attendance.requestedAt))}</td>
                  <td>
                    <span className={`status attendance-status status-${attendance.status}`}>
                      {statusLabel[attendance.status]}
                    </span>
                  </td>
                  <td>
                    {attendance.status === 'pending' ? (
                      <div className="row-actions">
                        <button
                          className="text-button"
                          type="button"
                          onClick={() => reviewAttendance(attendance, 'approved')}
                          disabled={busyId === attendance._id}
                        >
                          Setujui
                        </button>
                        <button
                          className="text-button delete-button"
                          type="button"
                          onClick={() => reviewAttendance(attendance, 'rejected')}
                          disabled={busyId === attendance._id}
                        >
                          Tolak
                        </button>
                      </div>
                    ) : (
                      <span className="reviewed-note">Selesai</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <footer className="footer">Gym Members · Verifikasi kehadiran</footer>
    </main>
  );
}

function Attendance() {
  const { hasRole } = useAuth();
  const isOwner = hasRole('owner');
  return isOwner ? <OwnerAttendance /> : <MemberAttendance />;
}

export default Attendance;
