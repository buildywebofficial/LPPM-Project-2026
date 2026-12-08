export interface KaprodiAntreanItem {
  id: string;
  code: string;
  academicYear: string;
  title: string;
  scheme: string;
  category: "Penelitian" | "Pengabdian";
  budget: string;
  author: string;
  entryDate: string;
  deadlineDate: string;
  status: "menunggu" | "proses";
  statusText: string;
  statusVariant: "warning" | "info" | "success" | "danger";
}

export const KAPRODI_ANTREAN_DATA: KaprodiAntreanItem[] = [
  {
    id: "PTU-2026-011",
    code: "PTU-2026-011",
    academicYear: "T.A. 2025/2026",
    title:
      "Sistem Pendukung Keputusan Penjadwalan Perkuliahan Berbasis Algoritma Genetika",
    scheme: "Penelitian Terapan Unggulan (PTU)",
    category: "Penelitian",
    budget: "Rp 15.000.000",
    author: "Ahmad Fauzi, M.Kom.",
    entryDate: "17 Feb 2026",
    deadlineDate: "28 Feb 2026",
    status: "menunggu",
    statusText: "MENUNGGU",
    statusVariant: "warning",
  },
  {
    id: "PDP-2026-015",
    code: "PDP-2026-015",
    academicYear: "T.A. 2025/2026",
    title:
      "Aplikasi Deteksi Penyakit Daun Tanaman Padi Menggunakan Deep Learning",
    scheme: "Penelitian Dosen Pemula (PDP)",
    category: "Penelitian",
    budget: "Rp 7.500.000",
    author: "Siti Nurhaliza, M.T.",
    entryDate: "18 Feb 2026",
    deadlineDate: "28 Feb 2026",
    status: "menunggu",
    statusText: "MENUNGGU",
    statusVariant: "warning",
  },
  {
    id: "PKM-2026-005",
    code: "PKM-2026-005",
    academicYear: "T.A. 2025/2026",
    title:
      "Pelatihan Pemanfaatan Sistem Informasi Desa untuk Aparatur Desa Glagah",
    scheme: "Pengabdian Kemitraan (PKM)",
    category: "Pengabdian",
    budget: "Rp 8.000.000",
    author: "Rina Wulandari, M.T.",
    entryDate: "19 Feb 2026",
    deadlineDate: "28 Feb 2026",
    status: "menunggu",
    statusText: "MENUNGGU",
    statusVariant: "warning",
  },
];

