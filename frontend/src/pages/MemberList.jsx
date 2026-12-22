import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../useAuth';

const loadErrorMessage = (requestError) =>
  requestError.response?.data?.message ||
  'Data anggota gagal dimuat. Periksa koneksi API dan MongoDB.';

const formatDate = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(`${date}T00:00:00Z`));
};

function MemberList() {
  const location = useLocation();
  const { hasRole, user } = useAuth();
  const isOwner = hasRole('owner');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');

  const activeCount = members.filter((member) => member.aktif).length;
  const inactiveCount = members.length - activeCount;
  const filteredMembers = members.filter((member) => {
    const query = search.trim().toLowerCase();
    return !query ||
      String(member.nama || '').toLowerCase().includes(query) ||
    (isOwner && String(member.noHp || '').includes(query));
  });
  const statsUnavailable = loading || Boolean(error);

  const getMembers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/gym-members');
      setMembers(Array.isArray(response.data) ? response.data : []);
    } catch (requestError) {
      console.error(requestError);
      setError(loadErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    api.get('/gym-members')
      .then((response) => {
        if (active) {
          setMembers(Array.isArray(response.data) ? response.data : []);
        }
      })
      .catch((requestError) => {
        console.error(requestError);
        if (active) setError(loadErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const deleteMember = async (member) => {
    if (!window.confirm(`Hapus data anggota ${member.nama}?`)) return;

    setBusyId(member.id);
    setError('');

    try {
      await api.delete(`/gym-members/${member.id}`);
      setMembers((currentMembers) =>
        currentMembers.filter((currentMember) => currentMember.id !== member.id)
      );
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.response?.data?.message || 'Data anggota gagal dihapus.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="page-content">
      <section className="dashboard-welcome">
        <div className="welcome-copy">
          <div className="welcome-topline">
            <span className="welcome-eyebrow">
              {new Intl.DateTimeFormat('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              }).format(new Date())}
            </span>
            <span className="welcome-live"><i /> {isOwner ? 'OWNER DASHBOARD' : 'MEMBER AREA'}</span>
          </div>
          <h1>Selamat datang, {isOwner ? 'Safa' : user?.nama?.split(' ')[0] || 'Anggota'}.</h1>
          <p>
            {isOwner
              ? 'Semua aktivitas dan data anggota, tertata dalam satu ruang.'
              : 'Senang melihatmu kembali. Siap bergerak lebih sehat hari ini?'}
          </p>
          {isOwner && (
            <Link className="welcome-action" to="/members/new">
              <span aria-hidden="true">+</span> Tambah anggota
            </Link>
          )}
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="art-ring art-ring-one" />
          <span className="art-ring art-ring-two" />
          <span className="art-figure">GM</span>
          <span className="art-caption">MOVE<br />BETTER</span>
        </div>
      </section>

      <section className="dashboard-stats" aria-label="Ringkasan anggota">
        <article className="stat-card">
          <div className="stat-icon stat-icon-total" aria-hidden="true">01</div>
          <div>
            <span>Total anggota</span>
            <strong>{statsUnavailable ? '—' : members.length}</strong>
            <small>Anggota terdaftar</small>
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-icon stat-icon-active" aria-hidden="true">✓</div>
          <div>
            <span>Anggota aktif</span>
            <strong>{statsUnavailable ? '—' : activeCount}</strong>
            <small>Status keanggotaan aktif</small>
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-icon stat-icon-inactive" aria-hidden="true">–</div>
          <div>
            <span>Belum aktif</span>
            <strong>{statsUnavailable ? '—' : inactiveCount}</strong>
            <small>Perlu tindak lanjut</small>
          </div>
        </article>
      </section>

      <section className="member-section" aria-labelledby="member-list-title">
        <div className="section-heading">
          <div>
            <h2 id="member-list-title">Daftar member</h2>
            <p>Informasi anggota yang tersimpan di database.</p>
          </div>
          <div className="list-tools">
            <label className="member-search">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={isOwner ? 'Cari nama atau nomor HP' : 'Cari nama anggota'}
                aria-label={isOwner
                  ? 'Cari anggota berdasarkan nama atau nomor HP'
                  : 'Cari anggota berdasarkan nama'}
              />
            </label>
            <button
              className="button button-secondary"
              type="button"
              onClick={getMembers}
              disabled={loading}
            >
              {loading ? 'Memuat...' : 'Muat ulang'}
            </button>
          </div>
        </div>

        {error && <p className="message error" role="alert">{error}</p>}
        {location.state?.notice && (
          <p className="message form-success" role="status">{location.state.notice}</p>
        )}

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama</th>
                {isOwner && <th>No. HP</th>}
                <th>Membership</th>
                <th>Tanggal daftar</th>
                <th>Tanggal berakhir</th>
                <th>Status</th>
                {isOwner && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isOwner ? 8 : 6} className="empty-data">Memuat data anggota...</td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={isOwner ? 8 : 6} className="empty-data">
                    {members.length === 0
                      ? 'Belum ada anggota. Tambahkan anggota pertama untuk memulai.'
                      : 'Anggota tidak ditemukan. Coba kata kunci lain.'}
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member._id || member.id}>
                    <td className="member-id">{member.id}</td>
                    <td className="member-name">{member.nama}</td>
                    {isOwner && <td>{member.noHp}</td>}
                    <td>
                      <span className="membership">{member.jenisMembership}</span>
                    </td>
                    <td>{formatDate(member.tanggalDaftar)}</td>
                    <td>{formatDate(member.tanggalExp)}</td>
                    <td>
                      <span className={`status ${member.aktif ? 'active-status' : 'inactive-status'}`}>
                        {member.aktif ? 'Aktif' : 'Tidak aktif'}
                      </span>
                    </td>
                    {isOwner && (
                      <td>
                        <div className="row-actions">
                          <Link className="text-button" to={`/members/${member.id}/edit`}>
                            Ubah
                          </Link>
                          <button
                            className="text-button delete-button"
                            type="button"
                            onClick={() => deleteMember(member)}
                            disabled={busyId === member.id}
                          >
                            {busyId === member.id ? 'Menghapus...' : 'Hapus'}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-note">
        <div className="note-mark" aria-hidden="true">i</div>
        <div>
          <h2>{isOwner ? 'Kelola dengan lebih mudah' : 'Informasi keanggotaan'}</h2>
          <p>
            {isOwner
              ? 'Data anggota dapat diperbarui kapan saja. Gunakan pencarian untuk menemukan anggota dengan cepat.'
              : 'Daftar ini menampilkan informasi anggota gym. Hubungi pengelola jika ada data yang perlu diperbarui.'}
          </p>
        </div>
        <span className={`note-status ${error ? 'note-status-error' : ''}`}>
          <i /> {loading ? 'Memuat data' : error ? 'Koneksi bermasalah' : 'Data tersinkron'}
        </span>
      </section>

      <footer className="footer">Gym Members · Sistem Informasi · {new Date().getFullYear()}</footer>
    </main>
  );
}

export default MemberList;
