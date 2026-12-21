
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
  const [pesan, setPesan] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPesan('');

    if (!form.nama || !form.email || !form.password) {
      setError('Nama, email, dan password wajib diisi.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError('Format email tidak valid.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    try {
      setLoading(true);

      const response = await api.post('/auth/register', form);

      setPesan(response.data.message || 'Registrasi berhasil!');
      navigate('/login/member', {
        replace: true,
        state: { email: form.email, notice: 'Akun berhasil dibuat. Silakan masuk.' }
      });

    } catch (err) {
      setError(
        err.response?.data?.message || 'Registrasi gagal. Periksa koneksi API'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <p className="form-subtitle">GYM MEMBERS MANAGEMENT</p>
        <h2>Buat Akun</h2>
        <p>Daftarkan akun untuk mengakses sistem Gym Members.</p>

        <form onSubmit={handleSubmit}>
          <label>Nama Lengkap</label>
          <input
            type="text"
            name="nama"
            value={form.nama}
            onChange={handleChange}
            placeholder="Masukkan nama lengkap"
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="contoh@email.com"
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimal 8 karakter"
          />

          <label>Kota</label>
          <input
            type="text"
            name="kota"
            value={form.alamat.kota}
            onChange={handleChange}
            placeholder="Masukkan kota"
          />

          {error && <p className="form-error">{error}</p>}
          {pesan && <p className="form-success">{pesan}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Mendaftarkan...' : 'Daftar Akun'}
          </button>
        </form>

        <p className="form-footer">
          Sudah punya akun? <Link to="/login/member">Masuk anggota</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
