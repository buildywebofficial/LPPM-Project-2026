export interface KetuaKpiData {
  totalUsulan: number;
  totalSubtext: string;
  lolos: number;
  lolosSubtext: string;
  proses: number;
  prosesSubtext: string;
  ditolak: number;
  ditolakSubtext: string;
  dosen: number;
  dosenSubtext: string;
}

export interface KetuaBudgetData {
  terserap: string;
  paguTotal: string;
  persentase: string;
}

export interface KetuaProdiStat {
  prodi: string;
  total: number;
  persentase: number;
  detail: string;
  color: string;
}

export interface KetuaActivityStat {
  kategori: string;
  total: number;
  anggaran: string;
  persentase: number;
  color: string;
}

export interface KetuaPriorityProposal {
  id: string;
  skema: string;
  judul: string;
  ketua: string;
  target: string;
  prodi: string;
  status: string;
  statusNote: string;
  pagu: string;
}

export const KETUA_DASHBOARD_DATA = {
  kpi: {
    totalUsulan: 24,
    totalSubtext: "15 Penelitian · 6 Pengabdian · 3 KKN",
    lolos: 16,
    lolosSubtext: "Tingkat kelulusan 66.7%",
    proses: 5,
    prosesSubtext: "Tahap telaah reviewer & revisi",
    ditolak: 3,
    ditolakSubtext: "Nilai di bawah ambang batas",
    dosen: 28,
    dosenSubtext: "Rasio partisipasi 82.4% dosen",
  },
  budget: {
    terserap: "Rp 185.500.000",
    paguTotal: "Rp 200.000.000",
    persentase: "92.8%",
  },
  prodiStats: [
    {
      prodi: "S1 Teknik Informatika",
      total: 16,
      persentase: 66.7,
      detail: "10 Penelitian · 4 Pengabdian Mitra · 2 KKN Tematik",
      color: "#026BB0",
    },
    {
      prodi: "D3 Manajemen Informatika",
      total: 8,
      persentase: 33.3,
      detail: "5 Penelitian · 2 Pengabdian Mitra · 1 KKN Tematik",
      color: "#176443",
    },
  ],
  activityStats: [
    {
      kategori: "Penelitian",
      total: 15,
      anggaran: "Rp 172.500.000",
      persentase: 62.5,
      color: "#043975",
    },
    {
      kategori: "Pengabdian Masyarakat",
      total: 6,
      anggaran: "Rp 48.000.000",
      persentase: 25.0,
      color: "#176443",
    },
    {
      kategori: "KKN (Kuliah Kerja Nyata)",
      total: 3,
      anggaran: "Rp 24.000.000",
      persentase: 12.5,
      color: "#D97706",
    },
  ],
  priorityProposals: [
    {
      id: "PTU-2026-004",
      skema: "Penelitian Terapan (PTU)",
      judul: "Penerapan Computer Vision Deteksi Kematangan Buah Naga Banyuwangi",
      ketua: "Dr. Bambang Irawan, M.Kom.",
      target: "Target Jurnal SINTA 2",
      prodi: "Teknik Informatika",
      status: "Lolos Pendanaan",
      statusNote: "Reviewer: Rekomendasi Terima",
      pagu: "Rp 15.000.000",
    },
    {
      id: "PTU-2026-007",
      skema: "Penelitian Terapan (PTU)",
      judul:
        "Sistem Informasi Rekomendasi Destinasi Wisata Menggunakan Algoritma Collaborative Filtering",
      ketua: "Dedi Hendrawan, M.Cs.",
      target: "Target Jurnal SINTA 3",
      prodi: "Teknik Informatika",
      status: "Lolos Pendanaan",
      statusNote: "Reviewer: Rekomendasi Terima",
      pagu: "Rp 14.500.000",
    },
    {
      id: "PKM-2026-003",
      skema: "Pengabdian Mitra (PKM)",
      judul:
        "Pendampingan Literasi Keuangan Digital dan Keamanan Transaksi Perbankan Daring Warga Desa Kemiren",
      ketua: "Rina Wulandari, M.T.",
      target: "Mitra Desa Adat Kemiren",
      prodi: "Teknik Informatika",
      status: "Lolos Pendanaan",
      statusNote: "Reviewer: Rekomendasi Terima",
      pagu: "Rp 8.000.000",
    },
    {
      id: "PDP-2026-002",
      skema: "Penelitian Dosen Pemula (PDP)",
      judul:
        "Klasifikasi Citra Kerusakan Daun Tanaman Kakao Berbasis Arsitektur Ringan MobileNetV2",
      ketua: "Fajar Pratama, M.Kom.",
      target: "Target Jurnal SINTA 4",
      prodi: "Manajemen Informatika",
      status: "Lolos Pendanaan",
      statusNote: "Reviewer: Rekomendasi Terima",
      pagu: "Rp 10.000.000",
    },
  ],
};

