import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { role } = useParams();
  const [form, setForm] = useState({
    email: location.state?.email || '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post(`/auth/login/${role}`, form);
      localStorage.setItem('gym-members-token', response.data.token);
      localStorage.setItem('gym-members-role', response.data.user.role);
      navigate('/', { replace: true });
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.response?.data?.message ||
        'Login gagal. Periksa koneksi API dan MongoDB.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!role) {
    return (
      <main className="form-page">
        <section className="form-card login-choice">
          <p className="form-subtitle">GYM MEMBERS MANAGEMENT</p>
          <h1>Masuk ke akun</h1>
          <p className="form-description">Pilih jenis akun untuk melanjutkan.</p>
          <Link className="button button-primary" to="/login/owner">
            Masuk sebagai pemilik
          </Link>
          <Link className="button button-secondary" to="/login/member">
            Masuk sebagai anggota
          </Link>
          <p className="form-footer">
            Belum punya akun anggota? <Link to="/register">Daftar di sini</Link>
          </p>
        </section>
      </main>
    );
  }

  if (role !== 'owner' && role !== 'member') {
    return null;
  }

  const isOwnerLogin = role === 'owner';

  return (
    <main className="form-page">
      <section className="form-card">
        <p className="form-subtitle">
          {isOwnerLogin ? 'AKSES PEMILIK' : 'AKSES ANGGOTA'}
        </p>
        <h1>Masuk sebagai {isOwnerLogin ? 'pemilik' : 'anggota'}</h1>
        <p className="form-description">
          {isOwnerLogin
            ? 'Pemilik dapat mengelola data anggota gym.'
            : 'Anggota dapat melihat daftar anggota gym.'}
        </p>

        {location.state?.notice && (
          <p className="form-success" role="status">{location.state.notice}</p>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="nama@email.com"
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder="Masukkan password"
            autoComplete="current-password"
            required
          />

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>

        {isOwnerLogin ? (
          <p className="form-footer">
            Akun pemilik dikelola melalui konfigurasi aplikasi.{' '}
            <Link to="/login/member">Masuk sebagai anggota</Link>
          </p>
        ) : (
          <p className="form-footer">
            Belum punya akun? <Link to="/register">Daftar anggota</Link>
          </p>
        )}
      </section>
    </main>
  );
}

export default Login;
