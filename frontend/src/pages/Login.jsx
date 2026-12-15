import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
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
      const response = await api.post('/auth/login', form);
      localStorage.setItem('gym-members-token', response.data.token);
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

  return (
    <main className="form-page">
      <section className="form-card">
        <p className="form-subtitle">GYM MEMBERS MANAGEMENT</p>
        <h1>Selamat datang kembali</h1>
        <p className="form-description">Masuk dengan akun yang sudah terdaftar.</p>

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

        <p className="form-footer">
          Belum punya akun? <Link to="/register">Buat akun</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
