
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nama: '',
    noHp: '',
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

    if (!form.nama || !form.noHp || !form.email || !form.password) {
      setError('Nama, nomor HP, email, dan password wajib diisi.');
      return;
    }

    if (!/^08\d{8,13}$/.test(form.noHp)) {
      setError('Nomor HP harus diawali 08 dan berisi 10–15 digit.');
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
          <label htmlFor="nama">Nama Lengkap</label>
          <input
            id="nama"
            type="text"
            name="nama"
            value={form.nama}
            onChange={handleChange}
            placeholder="Masukkan nama lengkap"
            autoComplete="name"
            required
          />

          <label htmlFor="noHp">Nomor HP yang didaftarkan ke gym</label>
          <input
            id="noHp"
            type="tel"
            name="noHp"
            value={form.noHp}
            onChange={handleChange}
            placeholder="08xxxxxxxxxx"
            autoComplete="tel"
            inputMode="numeric"
            required
          />

          <p className="form-hint">
            Nama dan nomor HP harus sesuai dengan data pemilik. Nomor HP hanya untuk mencocokkan akun, bukan untuk absensi.
          </p>

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="contoh@email.com"
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
            required
          />

          <label htmlFor="kota">Kota</label>
          <input
            id="kota"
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
