# LPPM Project 2026

Sistem Informasi LPPM (Lembaga Penelitian dan Pengabdian kepada Masyarakat)
STIKOM PGRI Banyuwangi — frontend + backend.

## Struktur

- `frontend/` — Next.js 16 (App Router), Tailwind, halaman publik + dashboard per role
  (Admin LPPM, Ketua LPPM, Kaprodi, Dosen, Reviewer, Prodi).
  Jalankan: `npm install && npm run dev` (port 3000).
- `backend/` — Next.js API Routes + Prisma (MySQL), RFC 7807 problem+json,
  cookie auth `lppm_token`, role-gate middleware per route.
  Jalankan: `npm install && npx prisma generate && npm run dev` (port 3100).
  Salin `.env.example` → `.env` lalu isi kredensial database.

## Fitur

- Pengajuan proposal hibah, alur verifikasi kaprodi, penilaian reviewer,
  penugasan reviewer, surat tugas, laporan kemajuan, luaran & publikasi,
  rekap ketua, log audit.
- Halaman publik (beranda, berita/pengumuman, publikasi, dokumen) semuanya
  menarik data dari API — tanpa konten hardcoded.

## Auth

Default seed akun ada di `backend/prisma/seed` — lihat dokumentasi deployment.
