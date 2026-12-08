export interface DosenProposal {
  id: string;
  code: string;
  academicYear: string;
  title: string;
  scheme: string;
  infoSub: string;
  submitDate: string;
  category: "Penelitian" | "Pengabdian" | "KKN";
  statusKey: "revisi" | "review" | "didanai" | "draft";
  statusText: string;
  statusSub: string;
  statusVariant: "warning" | "info" | "success" | "neutral";
  actionText: string;
  actionHref: string;
}

export const DOSEN_PROPOSALS_LIST: DosenProposal[] = [
  {
    id: "prop-1",
    code: "PTU-2026-004",
    academicYear: "T.A. 2025/2026",
    title: "Penerapan Computer Vision Deteksi Kematangan Buah Naga Banyuwangi",
    scheme: "Penelitian Terapan Unggulan (PTU)",
    infoSub: "Skema: Penelitian Terapan Unggulan (PTU) · Pagu Rp 14.500.000",
    submitDate: "12 Feb 2026",
    category: "Penelitian",
    statusKey: "revisi",
    statusText: "PERLU REVISI",
    statusSub: "Batas: 24 Feb 2026",
    statusVariant: "warning",
    actionText: "Revisi Proposal",
    actionHref: "/dosen/revisi",
  },
  {
    id: "prop-2",
    code: "PDP-2026-012",
    academicYear: "T.A. 2025/2026",
    title:
      "Sistem Informasi Rekomendasi Destinasi Wisata Menggunakan Algoritma Collaborative Filtering",
    scheme: "Penelitian Dosen Pemula (PDP)",
    infoSub: "Skema: Penelitian Dosen Pemula (PDP) · Pagu Rp 7.500.000",
    submitDate: "10 Feb 2026",
    category: "Penelitian",
    statusKey: "review",
    statusText: "SEDANG DIREVIEW",
    statusSub: "Reviewer 1 & 2",
    statusVariant: "info",
    actionText: "Lihat Detail",
    actionHref: "/dosen/proposal/PDP-2026-012",
  },
  {
    id: "prop-3",
    code: "PKM-2026-002",
    academicYear: "T.A. 2025/2026",
    title:
      "Pendampingan Literasi Keuangan Digital dan Keamanan Transaksi Perbankan Daring Warga Desa Kemiren",
    scheme: "Pengabdian Reguler",
    infoSub: "Skema: Pengabdian Reguler · Pagu Rp 8.000.000",
    submitDate: "14 Feb 2026",
    category: "Pengabdian",
    statusKey: "review",
    statusText: "SEDANG DIREVIEW",
    statusSub: "Reviewer 1 & 2",
    statusVariant: "info",
    actionText: "Lihat Detail",
    actionHref: "/dosen/proposal/PKM-2026-002",
  },
  {
    id: "prop-4",
    code: "PKM-2025-008",
    academicYear: "T.A. 2024/2025",
    title:
      "Pelatihan Digital Marketing dan Pembukuan Kasir QRIS UMKM Lereng Ijen",
    scheme: "Pengabdian Kemitraan (PKM)",
    infoSub: "Skema: Pengabdian Kemitraan (PKM) · Mitra Tamansari",
    submitDate: "15 Agu 2025",
    category: "Pengabdian",
    statusKey: "didanai",
    statusText: "DIDANAI & SELESAI",
    statusSub: "Laporan Akhir Diterima",
    statusVariant: "success",
    actionText: "Lihat Detail",
    actionHref: "/dosen/proposal/PKM-2025-008",
  },
  {
    id: "prop-5",
    code: "PTU-2025-001",
    academicYear: "T.A. 2024/2025",
    title:
      "Audit Kematangan Keamanan Siber Layanan Publik Instansi Daerah Berbasis Kerangka Kerja NIST",
    scheme: "Penelitian Terapan Unggulan (PTU)",
    infoSub: "Skema: Penelitian Terapan Unggulan (PTU) · Luaran: SINTA 2",
    submitDate: "20 Mar 2025",
    category: "Penelitian",
    statusKey: "didanai",
    statusText: "DIDANAI & SELESAI",
    statusSub: "Sertifikat HKI Terbit",
    statusVariant: "success",
    actionText: "Lihat Detail",
    actionHref: "/dosen/proposal/PTU-2025-001",
  },
  {
    id: "prop-6",
    code: "KKN-2025-003",
    academicYear: "T.A. 2024/2025",
    title:
      "Pemberdayaan Ekonomi Kreatif Berbasis Digital Desa Wisata Tamansari Licin",
    scheme: "KKN Tematik",
    infoSub: "Skema: KKN Tematik · DPL: Dr. Bambang Irawan, M.Kom. (25 Mahasiswa)",
    submitDate: "28 Agu 2025",
    category: "KKN",
    statusKey: "didanai",
    statusText: "DIDANAI & SELESAI",
    statusSub: "Laporan Akhir Disetujui",
    statusVariant: "success",
    actionText: "Lihat Detail",
    actionHref: "/dosen/proposal/KKN-2025-003",
  },
  {
    id: "prop-7",
    code: "DRAFT-2026-X",
    academicYear: "Belum Dikirim",
    title:
      "Sistem Deteksi Anomali Jaringan Komputer Kampus Berbasis Machine Learning",
    scheme: "Penelitian Terapan Unggulan (PTU)",
    infoSub: "Skema: Penelitian Terapan Unggulan (PTU) · Draf Tersimpan",
    submitDate: "17 Feb 2026",
    category: "Penelitian",
    statusKey: "draft",
    statusText: "DRAF TERSIMPAN",
    statusSub: "Menunggu Pengiriman",
    statusVariant: "neutral",
    actionText: "Lanjutkan Isi",
    actionHref: "/dosen/pengajuan",
  },
];

