
import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate
} from 'react-router-dom';
import api from './services/api';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');

  return token ? children : <Navigate to="/login" replace />;
}

function Dashboard() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    getMembers();
  }, []);

  const getMembers = async () => {
    try {
      const response = await api.get('/gym-members');
      setMembers(response.data);
    } catch (err) {
      setError('Data anggota belum bisa dimuat.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const totalAktif = members.filter(
    (member) => Number(member.aktif) === 1 || member.aktif === true
  ).length;

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">♡</div>
          <div>
            <h2>gym members</h2>
            <span>MEMBER MANAGEMENT</span>
          </div>
        </div>

        <div className="menu-label">MENU UTAMA</div>

        <a href="#dashboard" className="menu-item active">
          <span>DS</span> Dashboard
        </a>

        <a href="#anggota" className="menu-item">
          <span>DA</span> Data Anggota
        </a>

        <button className="logout-button" onClick={handleLogout}>
          <span>↪</span> Logout
        </button>

        <div className="sidebar-bottom">
          <div className="profile-circle">
            {(user.nama || 'S').charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{user.nama || 'Administrator'}</strong>
            <small>NPM: 2428240131</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Dashboard / Data Anggota</span>
          <div className="user-info">
            <div className="user-avatar">
              {(user.nama || 'S').charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.nama || 'Administrator'}</strong>
              <small>{user.email || 'Pengguna'}</small>
            </div>
          </div>
        </header>

        <section className="page-content" id="dashboard">
          <div className="welcome">
            <div>
              <span className="section-label">
                GYM MEMBERS MANAGEMENT
              </span>
              <h1>Data Anggota</h1>
              <p>Kelola dan pantau data anggota gym.</p>
            </div>
            <div className="welcome-decoration">✿</div>
          </div>

          <div className="overview">
            <div className="overview-intro">
              <span className="flower-icon">✿</span>
              <div>
                <small>RINGKASAN</small>
                <h3>Ringkasan Data<br />Anggota Gym</h3>
                <p>Informasi anggota yang terdaftar.</p>
              </div>
            </div>

            <div className="stat-item">
              <small>TOTAL ANGGOTA</small>
              <h2>{loading ? '...' : members.length}</h2>
              <p>Jumlah seluruh anggota</p>
            </div>

            <div className="stat-item">
              <small>ANGGOTA AKTIF</small>
              <h2>{loading ? '...' : totalAktif}</h2>
              <p>Anggota dengan status aktif</p>
            </div>
          </div>

          <section className="member-section" id="anggota">
            <div className="section-heading">
              <div>
                <span className="section-label">DATA MEMBER</span>
                <h2>Daftar Anggota</h2>
                <p>Daftar seluruh anggota yang terdaftar di gym.</p>
              </div>
              <span className="member-count">
                {members.length} Anggota
              </span>
            </div>

            {loading ? (
              <p className="message">Memuat data anggota...</p>
            ) : error ? (
              <p className="message error">{error}</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nama Anggota</th>
                      <th>No. HP</th>
                      <th>Jenis Membership</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.length > 0 ? (
                      members.map((member) => (
                        <tr key={member._id || member.id}>
                          <td>{member._id || member.id}</td>
                          <td>{member.nama}</td>
                          <td>{member.noHp || '-'}</td>
                          <td>
                            <span className="membership">
                              {member.jenisMembership || '-'}
                            </span>
                          </td>
                          <td>
                            <span className={
                              Number(member.aktif) === 1 || member.aktif === true
                                ? 'status active-status'
                                : 'status inactive-status'
                            }>
                              {Number(member.aktif) === 1 || member.aktif === true
                                ? 'Aktif'
                                : 'Tidak Aktif'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="empty-data">
                          Belum ada data anggota.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="footer">
            Gym Members | NPM 2428240131 | Sistem Informasi
          </footer>
        </section>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
