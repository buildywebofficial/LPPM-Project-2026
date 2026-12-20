# Design System — Sistem Informasi LPPM STIKOM PGRI Banyuwangi

Dokumen ini memetakan implementasi **Design System** pada `PROJECT-LPPM-Frontend` (Next.js 16 + Tailwind CSS v4 + CVA + Shadcn UI) terhadap konsep mata kuliah **Design System (`KK112111` — Styled Design)**: *Design Tokens*, *Atomic Design*, *Extending & Style Inheritance*, *Dynamic Styling berbasis Props*, dan *Responsive Media Queries*.

---

## 1. Design Tokens (Warna & Tipografi)

### Palet Warna Institusi
| Token / Peran | Hex | Penggunaan |
|---|---|---|
| **Primary Navy** | `#043975` | Header, banner halaman, heading utama, tombol aksi primer |
| **Accent Sky Blue** | `#0384D6` | Tautan aktif, status *Dalam Proses*, highlight interaksi hover |
| **Surface Tint** | `#EAF3FA` | Latar badge informasi, ikon highlight, sel header tabel |
| **Canvas Background** | `#F4F6F9` | Latar belakang utama halaman publik & dashboard |
| **Border Neutral** | `#C9D3DF` / `#E4E9F0` | Garis tepi kartu, input formulir, pemisah baris tabel |
| **Text Primary / Muted** | `#172B43` / `#52647A` | Teks isi utama dan keterangan sekunder (kontras WCAG AA) |
| **Semantic Success** | `#176443` / `#166534` | Status `LOLOS`, `SELESAI`, `SETUJUI`, `TERBIT` |
| **Semantic Warning** | `#704B00` / `#FFF5D6` | Status `PERLU_REVISI`, peringatan batas waktu |
| **Semantic Danger** | `#B42318` / `#FEF3F2` | Status `DITOLAK`, galat validasi, *Error Boundary* |

### Tipografi
* **Font Family:** `Montserrat` (di-load lewat `next/font/google` dengan CSS variable `--font-montserrat`, bobot `300–800`, `display: "swap"`).
* **Hierarki Skala:**
  * Page Title (`h1`): `24px–30px` (`text-2xl sm:text-3xl font-bold`)
  * Section Title (`h2/h3`): `16px–20px` (`text-base sm:text-lg font-bold`)
  * Body & Tabel: `13px–14px` (`text-sm leading-relaxed`)
  * Label / Badge / Breadcrumb: `11px–12px` (`text-[11px] uppercase tracking-wider font-semibold`)

---

## 2. Arsitektur Atomic Design

Seluruh antarmuka dibangun secara modular mengikuti hirarki **Atomic Design**:

| Level Atomic | Lokasi Folder | Komponen Implementasi |
|---|---|---|
| **Atoms** | `components/ui/` | `Button` (`button.tsx`), `Badge` (`badge.tsx`), `Skeleton` (`skeleton.tsx`), `Table` (`table.tsx`) |
| **Molecules** | `components/shared/` | `StatusBadge` (`StatusBadge.tsx`), `ProposalProgressStepper` (`ProposalProgressStepper.tsx`) |
| **Organisms** | `components/dashboard/` & `components/public/` | `DashboardSidebar`, `DashboardHeader`, `RoleSwitcher`, `PublicNavbar`, `PublicFooter` |
| **Templates** | `components/dashboard/DashboardShell.tsx`, `app/(public)/layout.tsx`, `app/(auth)/layout.tsx` | Kerangka layout terpadu portal publik, autentikasi, dan dashboard 5 role |
| **Pages** | `app/(public)/*`, `app/(auth)/login`, `app/(dashboard)/*` | 43 rute halaman penuh yang mengonsumsi komponen secara konsisten |

---

## 3. Dynamic Styling Berbasis Props & Style Inheritance

Sebagaimana konsep **Extending & Dynamic Props Styling** pada *Styled Components*, proyek ini menerapkan mekanisme yang setara namun **zero-runtime & kompatibel penuh dengan React Server Components (Next.js 16)** melalui **`class-variance-authority` (CVA)** dan helper **`cn()`** (`clsx` + `tailwind-merge` di `lib/utils.ts`):

* **Props Variant & Size (`components/ui/button.tsx` & `badge.tsx`):**
  Satu komponen dasar (`Button` / `Badge`) diwariskan dan divariasikan secara dinamis lewat props (`variant`: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`; `size`: `sm`, `default`, `lg`, `icon`) tanpa duplikasi CSS.
* **Dynamic Semantic Mapping (`components/shared/StatusBadge.tsx`):**
  Warna, latar, dan tipografi badge berubah otomatis mengikuti prop `variant` (`success`, `warning`, `danger`, `info`) dari status proposal di database.
* **Responsive Media Queries:**
  Seluruh grid, navigasi sidebar, kartu metrik, dan tabel menggunakan breakpoint standar (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`) agar tetap nyaman di mobile maupun desktop.
