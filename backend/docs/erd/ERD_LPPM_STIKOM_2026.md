# Entity Relationship Diagram (ERD) — Sistem Informasi LPPM STIKOM PGRI Banyuwangi

> [!NOTE]
> ERD ini digenerate 100% akurat langsung dari [schema.prisma](file:///home/kali/Documents/KIKY/KULIAH/PROJECT-LPPM-Backend/prisma/schema.prisma) dan database MySQL produksi (`lppm`) — mencakup **19 entitas (tabel)**, seluruh `PK`/`FK`/`UK`, relasi kardinalitas, dan **10 enum** (termasuk kolom terbaru `users.email` dan `berita.slug`).

---

## 1. ERD Lengkap (Gambar Resolusi Tinggi — 19 Entitas · 22 Relasi)

![ERD Lengkap Sistem Informasi LPPM STIKOM PGRI Banyuwangi](/home/kali/.gemini/antigravity/brain/a6c242b2-6822-4da4-8a44-c130dcf56082/ERD_LPPM_STIKOM_2026.png)

> [!TIP]
> Untuk zoom tanpa batas (vektor tajam) atau edit posisi tabel, buka file berikut di folder project:
> - **SVG (Infinite Zoom):** [ERD_LPPM_STIKOM_2026.svg](file:///home/kali/Documents/KIKY/KULIAH/ERD_LPPM_STIKOM_2026.svg)
> - **PNG (High-Res 220 DPI):** [ERD_LPPM_STIKOM_2026.png](file:///home/kali/Documents/KIKY/KULIAH/ERD_LPPM_STIKOM_2026.png)
> - **Draw.io (Editable):** [ERD_LPPM_STIKOM_2026.drawio](file:///home/kali/Documents/KIKY/KULIAH/ERD_LPPM_STIKOM_2026.drawio)

### Versi Mermaid (Teks)

```mermaid
erDiagram
    program_studi {
        varchar(36) id PK
        varchar(20) kode UK "TI | MI"
        varchar(100) nama
    }

    periode_akademik {
        varchar(36) id PK
        varchar(50) nama
        int tahun_mulai
        int tahun_selesai
        boolean is_active
    }

    form_field_configs {
        varchar(36) id PK
        enum jenis_proposal UK "PENELITIAN|PENGABDIAN|KKN"
        varchar(150) label UK
        varchar(50) tipe_input
        json opsi
        boolean wajib
        int urutan
    }

    users {
        varchar(36) id PK
        varchar(20) nidn UK
        varchar(150) nama
        varchar(150) email
        varchar(255) password_hash
        varchar(255) foto
        varchar(36) program_studi_id FK
        enum status "AKTIF|NONAKTIF"
        datetime created_at
        datetime updated_at
    }

    user_roles {
        varchar(36) id PK
        varchar(36) user_id FK
        enum role "DOSEN|KAPRODI|REVIEWER|ADMIN|KETUA_STIKOM|KETUA_LPPM|PRODI"
    }

    proposals {
        varchar(36) id PK
        varchar(36) dosen_id FK
        varchar(36) program_studi_id FK
        varchar(36) periode_id FK
        enum jenis "PENELITIAN|PENGABDIAN|KKN"
        varchar(255) judul
        text abstrak
        decimal anggaran
        enum sumber_dana "INTERNAL|EKSTERNAL|MANDIRI"
        json field_tambahan
        varchar(255) link_laporan_kemajuan
        varchar(255) link_laporan_akhir
        enum status "StatusProposal"
        datetime created_at
        datetime updated_at
    }

    proposal_members {
        varchar(36) id PK
        varchar(36) proposal_id FK
        varchar(36) user_id FK
    }

    luaran {
        varchar(36) id PK
        varchar(36) proposal_id FK
        varchar(200) nama_jurnal
        varchar(20) volume
        varchar(20) nomor
        int tahun
        json field_tambahan
        datetime created_at
    }

    verifications {
        varchar(36) id PK
        varchar(36) proposal_id FK
        enum tahap "ADMIN|KAPRODI"
        varchar(36) verifikator_id FK
        enum keputusan "SETUJUI|REVISI|TOLAK"
        text catatan
        datetime created_at
    }

    reviews {
        varchar(36) id PK
        varchar(36) proposal_id FK
        varchar(36) reviewer_id FK
        int urutan_reviewer "1 | 2"
        int skor
        enum rekomendasi "TERIMA|REVISI|TOLAK"
        text catatan
        datetime created_at
    }

    review_evaluations {
        varchar(36) id PK
        varchar(36) proposal_id FK "UNIQUE (1:1)"
        enum hasil_kombinasi "TERIMA_TERIMA|ADA_REVISI|TERIMA_TOLAK"
        enum keputusan_akhir "LOLOS|REVISI|DITOLAK"
        varchar(36) diputuskan_oleh FK
        text catatan
        datetime created_at
    }

    documents {
        varchar(36) id PK
        varchar(36) proposal_id FK "UNIQUE (1:1)"
        varchar(50) nomor_sk UK
        varchar(50) nomor_st UK
        date tanggal_terbit
        varchar(255) file_sk_path
        varchar(255) file_st_path
        varchar(36) dibuat_oleh FK
        datetime created_at
    }

    notifications {
        varchar(36) id PK
        varchar(36) user_id FK
        varchar(200) judul
        text pesan
        varchar(255) link
        boolean is_read
        datetime created_at
    }

    activity_logs {
        varchar(36) id PK
        varchar(36) proposal_id FK
        varchar(36) user_id FK
        varchar(100) aksi
        text keterangan
        datetime created_at
    }

    berita {
        varchar(36) id PK
        varchar(255) judul
        varchar(255) slug UK
        text konten
        varchar(255) gambar
        varchar(100) kategori
        varchar(20) status "DRAFT|REVIEW|TERBIT"
        varchar(36) penulis_id FK
        datetime published_at
        datetime created_at
    }

    dokumen_publik {
        varchar(36) id PK
        varchar(200) nama
        varchar(255) file_path
        varchar(100) kategori
        datetime created_at
    }

    galeri {
        varchar(36) id PK
        varchar(200) judul
        text deskripsi
        varchar(255) foto_path
        varchar(100) kategori
        datetime created_at
    }

    kuisioner {
        varchar(36) id PK
        varchar(200) judul
        text deskripsi
        json pertanyaan
        varchar(20) status "DRAFT|AKTIF|SELESAI"
        varchar(36) dibuat_oleh FK
        datetime created_at
        datetime updated_at
    }

    kuisioner_responses {
        varchar(36) id PK
        varchar(36) kuisioner_id FK
        varchar(150) nama_pengisi
        json data_jawaban
        datetime created_at
    }

    program_studi ||--o{ users : "memiliki"
    program_studi ||--o{ proposals : "menaungi"
    periode_akademik ||--o{ proposals : "membuka"
    users ||--o{ user_roles : "memiliki multi-role"
    users ||--o{ proposals : "mengajukan (ketua)"
    users ||--o{ proposal_members : "menjadi anggota"
    users ||--o{ verifications : "memverifikasi"
    users ||--o{ reviews : "menelaah"
    users ||--o{ review_evaluations : "memutuskan"
    users ||--o{ documents : "menerbitkan"
    users ||--o{ notifications : "menerima"
    users ||--o{ activity_logs : "melakukan aksi"
    users ||--o{ berita : "menulis"
    users ||--o{ kuisioner : "membuat"
    proposals ||--o{ proposal_members : "beranggotakan"
    proposals ||--o{ luaran : "menghasilkan"
    proposals ||--o{ verifications : "diverifikasi"
    proposals ||--o{ reviews : "dinilai (R1 & R2)"
    proposals ||--o| review_evaluations : "dikonsolidasi (1:1)"
    proposals ||--o| documents : "terbit SK/ST (1:1)"
    proposals ||--o{ activity_logs : "jejak audit"
    kuisioner ||--o{ kuisioner_responses : "diisi"
```

---

## 2. Sub-Diagram 1: Core Pengajuan, Verifikasi, Review & Penerbitan SK/ST
*(Lebih lega untuk di-screenshot ke slide sidang / Bab 3 Perancangan Sistem)*

```mermaid
erDiagram
    program_studi ||--o{ proposals : "menaungi"
    periode_akademik ||--o{ proposals : "periode aktif"
    users ||--o{ proposals : "ketua pengusul"
    proposals ||--o{ proposal_members : "anggota tim"
    users ||--o{ proposal_members : "dosen anggota"
    proposals ||--o{ luaran : "luaran & HKI"
    proposals ||--o{ verifications : "tahap ADMIN & KAPRODI"
    users ||--o{ verifications : "verifikator"
    proposals ||--o{ reviews : "double-blind (R1 & R2)"
    users ||--o{ reviews : "reviewer"
    proposals ||--o| review_evaluations : "tie-breaker (1:1)"
    proposals ||--o| documents : "SK & Surat Tugas (1:1)"
    proposals ||--o{ activity_logs : "audit trail"
```

---

## 3. Sub-Diagram 2: Auth Multi-Role, Master, Notifikasi & Portal Publik

```mermaid
erDiagram
    program_studi ||--o{ users : "homebase"
    users ||--o{ user_roles : "multi-role"
    users ||--o{ notifications : "notifikasi"
    users ||--o{ activity_logs : "pelaku log"
    users ||--o{ berita : "penulis berita"
    users ||--o{ kuisioner : "pembuat kuisioner"
    kuisioner ||--o{ kuisioner_responses : "jawaban publik"
    form_field_configs {
        varchar(36) id PK
        enum jenis_proposal UK
        varchar(150) label UK
    }
    dokumen_publik {
        varchar(36) id PK
        varchar(200) nama
        varchar(255) file_path
    }
    galeri {
        varchar(36) id PK
        varchar(200) judul
        varchar(255) foto_path
    }
```

---

## 4. Ringkasan 19 Tabel & Constraint Unik

| No | Modul | Nama Tabel | Primary Key | Foreign Key | Unique / Index Penting |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Master (M8) | `program_studi` | `id` | — | `UK(kode)` |
| 2 | Master (M8) | `periode_akademik` | `id` | — | — |
| 3 | Master (M8) | `form_field_configs` | `id` | — | `UK(jenis_proposal, label)` |
| 4 | Auth (M1) | `users` | `id` | `program_studi_id` | `UK(nidn)` |
| 5 | Auth (M1) | `user_roles` | `id` | `user_id` (CASCADE) | `UK(user_id, role)` |
| 6 | Proposal (M2) | `proposals` | `id` | `dosen_id`, `program_studi_id`, `periode_id` | `IDX(status)` |
| 7 | Proposal (M2) | `proposal_members` | `id` | `proposal_id` (CASCADE), `user_id` | `UK(proposal_id, user_id)` |
| 8 | Proposal (M2) | `luaran` | `id` | `proposal_id` (CASCADE) | `IDX(proposal_id)` |
| 9 | Verifikasi (M3) | `verifications` | `id` | `proposal_id` (CASCADE), `verifikator_id` | `UK(proposal_id, tahap)` |
| 10 | Review (M3) | `reviews` | `id` | `proposal_id` (CASCADE), `reviewer_id` | `UK(proposal_id, urutan_reviewer)` |
| 11 | Review (M3) | `review_evaluations` | `id` | `proposal_id` (CASCADE), `diputuskan_oleh` | `UK(proposal_id)` (1:1) |
| 12 | Dokumen (M4) | `documents` | `id` | `proposal_id` (CASCADE), `dibuat_oleh` | `UK(proposal_id)`, `UK(nomor_sk)`, `UK(nomor_st)` |
| 13 | Notifikasi (M7) | `notifications` | `id` | `user_id` (CASCADE) | `IDX(user_id, is_read)` |
| 14 | Audit (M9) | `activity_logs` | `id` | `proposal_id` (CASCADE), `user_id` | `IDX(proposal_id)`, `IDX(created_at)` |
| 15 | Publik (M6) | `berita` | `id` | `penulis_id` | `UK(slug)`, `IDX(status)` |
| 16 | Publik (M6) | `dokumen_publik` | `id` | — | — |
| 17 | Publik (M6) | `galeri` | `id` | — | — |
| 18 | Publik (M6) | `kuisioner` | `id` | `dibuat_oleh` | `IDX(status)` |
| 19 | Publik (M6) | `kuisioner_responses` | `id` | `kuisioner_id` (SET NULL) | `IDX(kuisioner_id)` |

---

## 5. Daftar 10 Enum Database

| Enum | Nilai |
| :--- | :--- |
| `StatusProposal` | `DRAFT`, `MENUNGGU_VERIFIKASI_ADMIN`, `MENUNGGU_VERIFIKASI_KAPRODI`, `PERLU_REVISI`, `MENUNGGU_REVIEW`, `PERLU_KEPUTUSAN`, `MENUNGGU_SK_ST`, `LOLOS`, `DITOLAK`, `SELESAI` |
| `JenisProposal` | `PENELITIAN`, `PENGABDIAN`, `KKN` |
| `TahapVerifikasi` | `ADMIN`, `KAPRODI` |
| `Keputusan` | `SETUJUI`, `REVISI`, `TOLAK` |
| `RekomendasiReviewer` | `TERIMA`, `REVISI`, `TOLAK` |
| `HasilKombinasi` | `TERIMA_TERIMA`, `ADA_REVISI`, `TERIMA_TOLAK` |
| `KeputusanAkhir` | `LOLOS`, `REVISI`, `DITOLAK` |
| `SumberDana` | `INTERNAL`, `EKSTERNAL`, `MANDIRI` |
| `RoleName` | `DOSEN`, `KAPRODI`, `REVIEWER`, `ADMIN`, `KETUA_STIKOM`, `KETUA_LPPM`, `PRODI` |
| `StatusUser` | `AKTIF`, `NONAKTIF` |
