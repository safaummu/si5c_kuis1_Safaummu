import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../services/api';

const loadErrorMessage = (requestError) =>
  requestError.response?.data?.message ||
  'Data anggota gagal dimuat. Periksa koneksi API dan MongoDB.';

function MemberList() {
  const location = useLocation();
  const isOwner = localStorage.getItem('gym-members-role') === 'owner';
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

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
      <section className="page-heading">
        <div>
          <span className="section-label">GYM MEMBERS MANAGEMENT</span>
          <h1>Data Anggota</h1>
          <p>Kelola informasi keanggotaan dengan mudah dan teratur.</p>
        </div>

        <div className="total-card">
          <small>Total anggota</small>
          <strong>{loading ? '—' : members.length}</strong>
        </div>
      </section>

      <section className="member-section" aria-labelledby="member-list-title">
        <div className="section-heading">
          <div>
            <h2 id="member-list-title">Daftar member</h2>
            <p>Informasi anggota yang tersimpan di database.</p>
          </div>
          <button
            className="button button-secondary"
            type="button"
            onClick={getMembers}
            disabled={loading}
          >
            {loading ? 'Memuat...' : 'Muat ulang'}
          </button>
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
                <th>No. HP</th>
                <th>Membership</th>
                <th>Tanggal daftar</th>
                <th>Status</th>
                {isOwner && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isOwner ? 7 : 6} className="empty-data">Memuat data anggota...</td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={isOwner ? 7 : 6} className="empty-data">
                    Belum ada anggota. Tambahkan anggota pertama untuk memulai.
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member._id || member.id}>
                    <td className="member-id">{member.id}</td>
                    <td className="member-name">{member.nama}</td>
                    <td>{member.noHp}</td>
                    <td>
                      <span className="membership">{member.jenisMembership}</span>
                    </td>
                    <td>{member.tanggalDaftar}</td>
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

      <footer className="footer">Gym Members · Sistem Informasi</footer>
    </main>
  );
}

export default MemberList;
