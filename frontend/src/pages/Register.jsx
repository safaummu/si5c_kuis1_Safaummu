
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    alamat: {
      kota: ''
    }
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'kota') {
      setForm({
        ...form,
        alamat: {
          ...form.alamat,
          kota: value
        }
      });
    } else {
      setForm({
        ...form,
        [name]: value
      });
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await api.post('/auth/register', form);
      alert('Registrasi berhasil! Silakan login.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal.');
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleRegister}>
        <div className="auth-icon">✿</div>
        <h1>buat akun baru</h1>
        <p>Buat akun untuk bergabung dengan Gym Members</p>

        {error && <div className="auth-error">{error}</div>}

        <label>Nama Lengkap</label>
        <input
          name="nama"
          placeholder="Nama lengkap"
          value={form.nama}
          onChange={handleChange}
          required
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          placeholder="Minimal 4 karakter"
          value={form.password}
          onChange={handleChange}
          minLength={4}
          required
        />

        <label>Kota</label>
        <input
          name="kota"
          placeholder="Kota tempat tinggal"
          value={form.alamat.kota}
          onChange={handleChange}
          required
        />

        <button type="submit">Daftar</button>

        <div className="auth-link">
          Sudah punya akun? <Link to="/login">Login di sini</Link>
        </div>
      </form>
    </div>
  );
}

export default Register;
