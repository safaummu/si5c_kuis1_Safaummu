import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

const emptyForm = {
  nama: '',
  noHp: '',
  jenisMembership: 'bulanan',
  tanggalDaftar: '',
  aktif: true
};

function AddMember() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing) return undefined;

    let active = true;

    const loadMember = async () => {
      try {
        const response = await api.get(`/gym-members/${id}`);
        if (active) {
          setForm({
            nama: response.data.nama || '',
            noHp: response.data.noHp || '',
            jenisMembership: response.data.jenisMembership || 'bulanan',
            tanggalDaftar: response.data.tanggalDaftar || '',
            aktif: response.data.aktif ?? true
          });
        }
      } catch (requestError) {
        console.error(requestError);
        if (active) {
          setError(
            requestError.response?.data?.message ||
            'Data anggota gagal dimuat.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMember();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.nama.trim() || !form.noHp || !form.tanggalDaftar) {
      setError('Nama, nomor HP, dan tanggal daftar wajib diisi.');
      return;
    }

    if (!/^08\d{8,13}$/.test(form.noHp)) {
      setError('Nomor HP harus diawali 08 dan berisi 10–15 digit.');
      return;
    }

    setSaving(true);
    try {
      if (isEditing) {
        await api.put(`/gym-members/${id}`, { ...form, nama: form.nama.trim() });
      } else {
        await api.post('/gym-members', { ...form, nama: form.nama.trim() });
      }
      navigate('/', {
        state: { notice: `Data anggota berhasil ${isEditing ? 'diperbarui' : 'ditambahkan'}.` }
      });
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.response?.data?.message || 'Data anggota gagal disimpan.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="form-page">
      <section className="form-card form-card-wide">
        <p className="form-subtitle">DATA KEANGGOTAAN</p>
        <h1>{isEditing ? 'Ubah data anggota' : 'Tambah member'}</h1>
        <p className="form-description">
          {isEditing
            ? 'Perbarui informasi anggota sesuai data terbaru.'
            : 'Lengkapi informasi berikut untuk mendaftarkan anggota baru.'}
        </p>
        <p className="form-hint">
          Tanggal berakhir membership dihitung otomatis dari tanggal daftar dan jenis paket.
        </p>

        {loading ? (
          <p className="message">Memuat data anggota...</p>
        ) : error && isEditing && !form.nama ? (
          <p className="form-error" role="alert">{error}</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="nama">Nama lengkap</label>
            <input
              id="nama"
              type="text"
              name="nama"
              value={form.nama}
              onChange={handleChange}
              placeholder="Contoh: Safa Ummu"
              autoComplete="name"
              required
            />

            <label htmlFor="noHp">Nomor HP</label>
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

            <label htmlFor="jenisMembership">Jenis membership</label>
            <select
              id="jenisMembership"
              name="jenisMembership"
              value={form.jenisMembership}
              onChange={handleChange}
              required
            >
              <option value="harian">Harian</option>
              <option value="bulanan">Bulanan</option>
              <option value="tahunan">Tahunan</option>
            </select>

            <label htmlFor="tanggalDaftar">Tanggal daftar</label>
            <input
              id="tanggalDaftar"
              type="date"
              name="tanggalDaftar"
              value={form.tanggalDaftar}
              onChange={handleChange}
              required
            />

            <label className="checkbox-label">
              <input
                type="checkbox"
                name="aktif"
                checked={form.aktif}
                onChange={handleChange}
              />
              Status anggota aktif
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Menyimpan...' : isEditing ? 'Simpan perubahan' : 'Simpan anggota'}
            </button>
          </form>
        )}

        <Link className="back-link" to="/">Kembali ke daftar anggota</Link>
      </section>
    </main>
  );
}

export default AddMember;
