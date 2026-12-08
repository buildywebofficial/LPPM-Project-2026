# Sambutan Frontend ↔ Backend — LPPM STIKOM

Tanggal: 3 Desember 2026
Frontend: `PROJECT-LPPM-Frontend` (Next.js 16.4.5, React 19.3)
Backend: `PROJECT-LPPM-Backend` (Next.js 14 API, Prisma, MySQL)

## Ringkasan

- **29 halaman** sudah disambungkan ke backend dan **diuji interaksi nyata** lewat
  browser (login → fetch → aksi submit → bukti di database).
- **6 halaman blocked** karena endpoint tidak ada di backend (daftar di bawah).
- Frontend memakai pola backend apa adanya: **RFC 7807** + cookie httpOnly
  `lppm_token` (bukan Bearer), prefix `/api` lewat `rewrites()`.

## Cara menjalankan

```bash
# backend (port 3100)
cd PROJECT-LPPM-Backend && npm run dev

# frontend (port 3000) — WAJIB production, `next dev` diblokir lintas origin
cd PROJECT-LPPM-Frontend && npx next start --port 3000
```

Login seed (semua akun): password `LppmDemo123!`

| Role | NIDN |
|---|---|
| Admin | `9999999001` |
| Ketua | `9999999003` |
| Kaprodi | `0412345678` |
| Dosen | `0412345680` |
| Reviewer | `0412345682` |

## Halaman teruji (29)

- **Public**: `/berita` (+detail), `/dokumen`
- **Dosen**: `/dosen` (dashboard), `/dosen/proposal` (list), `/dosen/proposal/[id]`
  (detail), `/dosen/pengajuan` (**submit end-to-end → proposal masuk DB status DRAFT**)
- **Kaprodi**: `/kaprodi`, `/kaprodi/antrean`, `/kaprodi/riwayat`,
  `/kaprodi/verifikasi/[id]` (**submit SETUJUI → status pindah ke MENUNGGU_VERIFIKASI_ADMIN**)
- **Admin**: `/admin`, `/admin/berita`, `/admin/log`, `/admin/formulir`,
  `/admin/verifikasi`, `/admin/profil`, `/admin/monitoring`
- **Reviewer**: `/reviewer`, `/reviewer/tugas`, `/reviewer/riwayat`,
  `/reviewer/penilaian/[id]` (**submit POST review → skor/rekomendasi tercatat di DB**)
- **Ketua**: `/ketua`, `/ketua/rekap`
- **Profil**: dosen, kaprodi, ketua, reviewer, admin (semua isi `/api/auth/me`)

## Perubahan backend yang dilakukan (3)

1. **`middleware.js`** — filter `proposalService.list()` untuk role REVIEWER:
   sebelumnya hanya `dosenId` (reviewer selalu dapat n=0). Ditambah:
   `syarat.push({ reviews: { some: { reviewerId: userId } } })`.
2. **`middleware.js`** — `GET /api/admin/form-field` dibuka ke semua role
   terautentikasi. Pengusul **wajib** membaca konfigurasi field wajib per jenis;
   sebelumnya ADMIN-only sehingga `POST /api/proposal` selalu 422
   (`Bidang Riset wajib diisi`) dan form pengajuan tidak akan pernah tembus.
3. Tidak ada perubahan lain — semua celah/endpoint tetap apa adanya.

## Perubahan frontend (pola)

1. **Auth**: `client.ts` → parse RFC 7807, `credentials: "include"`,
   `BASE_URL="/api"`; `auth.service.ts` → `petakanAkun()` + `ROLE_MAP`
   (`KETUA_STIKOM`/`KETUA_LPPM` → `KETUA_LPPM`, `PRODI` difilter).
2. **`next.config.ts`**: `rewrites()` `/api/* → localhost:3100`;
   `cacheComponents: false` + `partialPrefetching: false` (experimental Next 16
   membuat subtree dashboard tidak hydrate — semua fetch/effect mati).
3. **Data**: setiap view diadaptasi — state + `useEffect` fetch → cek
   `body.status === "success"` → map ke bentuk view. **`useMemo` wajib
   menyertakan state list di deps** (tanpa itu render memakai cache mock
   sehingga tes sempat false-positive "jalan").
4. **Form pengajuan** `POST /api/proposal`: ambil periode aktif
   (`/api/rekap/periode`) + `programStudiId` (dari list proposal dosen) +
   konfig field wajib (`/api/admin/form-field`) → `fieldTambahan` hanya berisi
   key terdaftar.
5. **Penilaian** `POST /api/proposal/[id]/review`: `rekomendasi`
   Terima/Revisi/Tolak → `TERIMA/REVISI/TOLAK`; **skor diturunkan dari
   keputusan** (90/70/40) karena form UI tidak punya input skor.
6. **Verifikasi** `POST /api/proposal/[id]/verifikasi`:
   keputusan → `SETUJUI/REVISI/TOLAK` + catatan.

## BUG KRITIS: Suspense + use(params) tidak resolve

**Gejala**: semua halaman `[id]` menampilkan skeleton selamanya (server HTML
berisi fallback, client tidak pernah mengganti). `curl` maupun browser, tunnel
maupun `localhost`, `rm -rf .next` + rebuild — tetap stuck.

**Akar**: pola `Suspense` + `use(params)` (Next 16.4.5 + React 19.3) pada
build ini tidak pernah resolve; streaming berhenti di fallback.

**Fix yang dipakai** (sudah diterapkan ke semua halaman `[id]`):

```tsx
// page.tsx — async server page, TANPA Suspense
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <View id={id} />;
}
```

Untuk page yang harus client: `const { id } = useParams<{ id: string }>()` (sinkron).

**Peringatan**: sebelum fix ini, tes "LULUS" pada halaman detail adalah
**false positive** — yang tampil adalah data mock karena fetch404/gagal.
Tes harus memakai **teks data asli** (judul `[DEMO]`, NIDN, UUID), bukan
sekadar ada/tidaknya tabel.

## Endpoint backend yang DITAMBAHKAN (7, semua mengikuti gaya yang ada)

1. `GET /api/proposal/[id]/catatan-review` — catatan reviewer untuk pengusul
   **tanpa identitas reviewer** (blinding utuh). Menyelesaikan gap `/dosen/revisi`.
2. `PUT /api/proposal/[id]/laporan` — simpan `linkLaporanKemajuan` /
   `linkLaporanAkhir` (DOSEN pemilik, status LOLOS/SELESAI).
3. `GET+POST /api/luaran` — daftar luaran (DOSEN: miliknya; ADMIN: semua) dan
   pendaftaran luaran baru oleh pengusul.
4. `GET /api/publikasi` — publik (tanpa login): luaran untuk portal publik.
5. `GET /api/akun` — daftar pengguna + role (ADMIN). Menyelesaikan `/admin/pengguna`.
6. `GET /api/penugasan` — penugasan reviewer per proposal (ADMIN).
7. `GET /api/surat-tugas` — proposal + dokumen SK/ST (ADMIN).

Middleware: `/api/publikasi` ditambahkan ke daftar rute publik; rule
`/api/admin/form-field` (lihat perubahan #2 di atas).

**Semua halaman sebelumnya "blocked" kini teruji**:
revisi (catatan tampil), laporan (submit PUT → `linkLaporanKemajuan` tercatat di DB),
luaran (POST → baris masuk), publikasi (artikel tampil tanpa login),
pengguna, penugasan, surat-tugas.

### Tidak ada angka dummy (audit final, build38)

Semua angka/tabel dihitung dari API:
- Metrik publikasi → `statistik` dari `/api/publikasi` (jurnal unik, jumlah artikel, prosiding)
- Tahap hibah dashboard dosen → diturunkan dari status proposal terbaru
- Checklist roadmap verifikasi → diturunkan dari field proposal (abstrak, pagu, anggota, drive, status)
- Metrik profil admin & ketua → `/api/auth/me`, `/api/surat-tugas`, `/api/akun`, `/api/proposal`
- Metrik log audit → dihitung dari `logItems` (APPROVE/ASSIGN/REJECT)
- **Fallback mock dihapus**: semua list state diinisialisasi `[]`; objek stats default
  netral (angka nol / "Memuat…") — API mati = halaman kosong, bukan data contoh.

### Catatan data yang masih kosong (bukan bug)

- `Luaran` dan `Documents` tidak punya baris seed → halaman luaran/publikasi/surat-tugas
  baru terisi setelah ada data (satu luaran sudah dibuat saat pengujian).
- Form pengajuan: field dinamis backend ("Bidang Riset", dll) diisi **pilihan pertama**
  sebagai nilai default sah — input dinamis penuh belum dibuat (keputusan desain tim).

## Catatan data

- Test submit membuat2 proposal nyata ("Sistem Deteksi Anomali Jaringan…",
  status DRAFT) dan mengubah status dua proposal `[DEMO]`
  (review tersimpan skor70/REVISI; verifikasi pindah ke MENUNGGU_VERIFIKASI_ADMIN).
  Untuk demo: `npx prisma db push` + `node prisma/seed.mjs` mengembalikan data awal.
