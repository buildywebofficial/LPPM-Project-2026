export interface DosenStats {
  totalUsulan: number;
  totalUsulanSub: string;
  perluRevisi: number;
  perluRevisiSub: string;
  dalamPenilaian: number;
  dalamPenilaianSub: string;
  didanaiSelesai: number;
  didanaiSelesaiSub: string;
}

export interface HibahStage {
  id: string;
  stepNum: string;
  statusLabel: string;
  title: string;
  dateRange: string;
  state: "completed" | "active" | "upcoming";
}

export interface ActiveProposal {
  id: string;
  code: string;
  scheme: string;
  title: string;
  members: string;
  statusText: string;
  statusSub: string;
  statusVariant: "warning" | "info" | "success" | "danger";
  actionLabel: string;
  actionHref: string;
  statusAsli?: string;
}

export const DOSEN_STATS_DATA: DosenStats = {
  totalUsulan: 7,
  totalUsulanSub: "4 Penelitian · 2 Pengabdian · 1 KKN",
  perluRevisi: 1,
  perluRevisiSub: "Catatan Reviewer Masuk",
  dalamPenilaian: 1,
  dalamPenilaianSub: "Tahap Double Blind Review",
  didanaiSelesai: 3,
  didanaiSelesaiSub: "Tahun Anggaran 2025 - 2026",
};

export const HIBAH_STAGES_DATA: HibahStage[] = [
  {
    id: "stage-1",
    stepNum: "TAHAP 01",
    statusLabel: "SELESAI",
    title: "Pengajuan Draf",
    dateRange: "1 s.d. 15 Februari 2026",
    state: "completed",
  },
  {
    id: "stage-2",
    stepNum: "TAHAP 02",
    statusLabel: "SELESAI",
    title: "Verifikasi Kaprodi",
    dateRange: "16 s.d. 20 Februari 2026",
    state: "completed",
  },
  {
    id: "stage-3",
    stepNum: "TAHAP 03",
    statusLabel: "SEDANG BERJALAN",
    title: "Review & Revisi",
    dateRange: "21 Februari s.d. 10 Maret 2026",
    state: "active",
  },
  {
    id: "stage-4",
    stepNum: "TAHAP 04",
    statusLabel: "MENDATANG",
    title: "Kontrak & Monev",
    dateRange: "15 Maret s.d. 30 Agustus 2026",
    state: "upcoming",
  },
];

export const ACTIVE_PROPOSALS_DATA: ActiveProposal[] = [
  {
    id: "prop-1",
    code: "PTU-2026-004",
    scheme: "Penelitian Terapan",
    title: "Penerapan Computer Vision Deteksi Kematangan Buah Naga Banyuwangi",
    members: "Anggota: Rina Wulandari, M.T. · 3 Mahasiswa TI",
    statusText: "REVISI MINOR",
    statusSub: "Catatan Reviewer Masuk",
    statusVariant: "warning",
    actionLabel: "Revisi Proposal",
    actionHref: "/dosen/revisi",
  },
  {
    id: "prop-2",
    code: "PDP-2026-012",
    scheme: "Dosen Pemula",
    title:
      "Sistem Informasi Rekomendasi Destinasi Wisata Menggunakan Algoritma Collaborative Filtering",
    members: "Anggota: Dedi Hendrawan, M.Cs. · 2 Mahasiswa TI",
    statusText: "SEDANG DIREVIEW",
    statusSub: "Reviewer 1 & Reviewer 2",
    statusVariant: "info",
    actionLabel: "Lihat Detail",
    actionHref: "/dosen/proposal",
  },
  {
    id: "prop-3",
    code: "PKM-2025-008",
    scheme: "Pengabdian Mitra",
    title:
      "Pelatihan Digital Marketing dan Pembukuan Kasir QRIS UMKM Lereng Ijen",
    members: "Mitra: Paguyuban Pedagang Tamansari",
    statusText: "DIDANAI & AKTIF",
    statusSub: "ST No. 104/ST-LPPM/2025",
    statusVariant: "success",
    actionLabel: "Unggah Laporan",
    actionHref: "/dosen/laporan",
  },
];

