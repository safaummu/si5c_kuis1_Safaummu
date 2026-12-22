# 2428240131-frontend

Aplikasi React + Vite untuk Gym Members. Frontend dapat memakai REST API lokal atau API serverless pada deployment Vercel yang sama.

## Menjalankan lokal

1. Salin `.env.example` di root menjadi `.env`, lalu isi MongoDB Atlas/local dan kredensial pemilik. Jangan commit file `.env`.

   ```sh
   npm ci
   npm run dev
   ```

2. Salin `frontend/.env.example` menjadi `frontend/.env`. Konfigurasi bawaan memakai `/api`, yang diteruskan Vite ke Express lokal di port 3000.

   ```sh
   npm ci --prefix frontend
   npm run dev --prefix frontend
   ```

   Buka `http://localhost:5173`. Vite meneruskan `/api/*` tanpa mengubah prefix, sesuai rute API Express.

## Deploy frontend dan API di Vercel

Konfigurasi root `vercel.json` mendefinisikan dua Vercel Services: `app` untuk Express dan `frontend` untuk Vite. Rute publik `/api/*` diarahkan ke Express; rute lain diarahkan ke frontend React.

1. Push repository ke GitHub, lalu import repository tersebut ke Vercel. Atur **Root Directory** ke root repository (bukan `frontend`); build masing-masing service dideteksi dari framework dan root yang tertera di `vercel.json`.
2. Tambahkan environment variables di Vercel untuk Production dan Preview:
   - `MONGO_URI`: connection string database MongoDB Atlas.
   - `JWT_SECRET`: secret acak yang kuat dan hanya disimpan di Vercel.
   - `ADMIN_EMAIL` dan `ADMIN_PASSWORD`: kredensial akun pemilik yang akan dibuat/diaktifkan API.
   - `ADMIN_NAME`: nama pemilik (opsional; default `Pemilik`).
   - `JWT_EXPIRES_IN`: masa berlaku token (opsional; default `1d`).
   - `VITE_API_URL`: gunakan `/api` (opsional; ini nilai bawaan).
   - `VITE_NIM`: NPM yang tampil pada navbar (opsional; ada nilai bawaan).
   - `CORS_ORIGIN`: hanya perlu diisi jika frontend dan API memakai origin berbeda.
3. Pastikan akses jaringan MongoDB mengizinkan koneksi dari deployment Vercel. Setelah environment variables disimpan, deploy atau redeploy project.

Frontend memanggil `/api/*` dari browser melalui rewrite publik, jadi tidak ada service binding antar-service yang diperlukan. Jika nanti kode server-side satu service memanggil service Vercel lain secara langsung, tambahkan binding pada service pemanggil; jangan gunakan binding URL saat build Vite.

Jangan masukkan kredensial database, `JWT_SECRET`, atau password pemilik ke kode, GitHub, atau variabel `VITE_*`. Variabel `VITE_*` disertakan ke bundle browser dan bukan tempat menyimpan secret.

## Fitur sesuai materi

- **Kuis 2 — Vite:** struktur React, routing SPA, konfigurasi Vite, `.env`, dan data dari API dengan Axios.
- **Kuis 3 — Form:** validasi client pada form registrasi dan data member, termasuk state bertingkat `alamat.kota`.
- **Tugas 4 — Axios & JWT:** login menyimpan token, Axios mengirim `Authorization: Bearer ...`, `/auth/me` memvalidasi sesi saat aplikasi dibuka, dan sesi dibersihkan saat API menjawab `401`.
- **CRUD & role:** daftar/detail, tambah, ubah, dan hapus member; tambah/ubah hanya untuk pemilik, sedangkan hapus hanya pemilik (peran pengelola/admin). Anggota hanya dapat melihat data.
- NPM ditampilkan di navbar pada setiap halaman untuk keperluan screenshot.

## Matriks akses

| Aksi | Anggota | Pemilik/Admin |
| --- | :---: | :---: |
| Melihat daftar member | Ya | Ya |
| Menambah dan mengubah member | Tidak | Ya |
| Menghapus member | Tidak | Ya |
| Mengajukan dan melihat absensi pribadi | Ya | Tidak |
| Memverifikasi absensi | Tidak | Ya |

Otorisasi penting juga diperiksa API, bukan hanya dengan menyembunyikan tombol di frontend.

## Pemeriksaan

```sh
npm run build --prefix frontend
npm run lint --prefix frontend
```

Jangan unggah `.env`, `node_modules/`, atau `dist/` ke repository. `.env.example` hanya berisi konfigurasi nonrahasia.

## Referensi materi

- [React — Pertemuan 1–6](https://rachmat-nur.gitbook.io/express/react/pertemuan-1.md)
- [React — Form dan CRUD](https://rachmat-nur.gitbook.io/express/react/pertemuan-5.md)
- [React — Build dan konfigurasi produksi](https://rachmat-nur.gitbook.io/express/react/pertemuan-6.md)
- [JWT — otorisasi berbasis peran](https://rachmat-nur.gitbook.io/express/autentikasi-stateless-dengan-jwt-and-keamanan-api/02-keamanan/05-otorisasi-berbasis-peran.md)
- [RESTful API — praktik CRUD](https://rachmat-nur.gitbook.io/express/restful-api/04-praktik-crud.md)
- [CORS](https://rachmat-nur.gitbook.io/express/middleware-and-konfigurasi-backend/02-konfigurasi-backend/01-cors.md)
- [Environment variable](https://rachmat-nur.gitbook.io/express/middleware-and-konfigurasi-backend/02-konfigurasi-backend/02-environment-variable.md)
