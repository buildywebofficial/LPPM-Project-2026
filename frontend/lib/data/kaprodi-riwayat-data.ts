export interface KaprodiRiwayatItem {
  id: string;
  code: string;
  scheme: string;
  title: string;
  author: string;
  decisionDate: string;
  decision: "approved" | "revised" | "rejected";
  decisionLabel: string;
  decisionSub: string;
  academicYear: string;
  yearCode: string;
  note: string;
}

export const KAPRODI_RIWAYAT_DATA: KaprodiRiwayatItem[] = [
  {
    id: "PTU-2026-007",
    code: "PTU-2026-007",
    scheme: "Penelitian Terapan",
    title:
      "Sistem Informasi Rekomendasi Destinasi Wisata Menggunakan Algoritma Collaborative Filtering",
    author: "Dedi Hendrawan, M.Cs.",
    decisionDate: "14 Feb 2026",
    decision: "approved",
    decisionLabel: "DISETUJUI",
    decisionSub: "Diteruskan ke Admin LPPM",
    academicYear: "T.A. 2025/2026",
    yearCode: "2026",
    note: "Kesesuaian tema dengan pustaka sistem rekomendasi prodi sudah baik. Pastikan target luaran jurnal SINTA 3 tercapai sesuai kontrak hibah.",
  },
  {
    id: "PDP-2026-012",
    code: "PDP-2026-012",
    scheme: "Dosen Pemula",
    title:
      "Aplikasi Inventarisasi Sarana Prasarana Kampus Berbasis Web Responsif",
    author: "Siti Nurhaliza, M.T.",
    decisionDate: "12 Feb 2026",
    decision: "revised",
    decisionLabel: "MINTA REVISI",
    decisionSub: "Catatan dikirim ke dosen",
    academicYear: "T.A. 2025/2026",
    yearCode: "2026",
    note: "Perlu memperdalam kajian literatur pada Bab 2 dan menambahkan analisis kebutuhan pengguna berbasis survei internal kampus sebelum lanjut ke tahap review.",
  },
  {
    id: "PKM-2026-003",
    code: "PKM-2026-003",
    scheme: "Pengabdian Mitra",
    title:
      "Pendampingan Literasi Keuangan Digital dan Keamanan Transaksi Perbankan Daring Warga Desa Kemiren",
    author: "Rina Wulandari, M.T.",
    decisionDate: "10 Feb 2026",
    decision: "approved",
    decisionLabel: "DISETUJUI",
    decisionSub: "Diteruskan ke Admin LPPM",
    academicYear: "T.A. 2025/2026",
    yearCode: "2026",
    note: "Mitra desa wisata relevan dengan program pemberdayaan masyarakat. Rencana kegiatan dan indikator keberhasilan sudah terukur.",
  },
  {
    id: "PTU-2026-004",
    code: "PTU-2026-004",
    scheme: "Penelitian Terapan",
    title:
      "Penerapan Computer Vision Deteksi Kematangan Buah Naga Banyuwangi",
    author: "Dr. Bambang Irawan, M.Kom.",
    decisionDate: "8 Feb 2026",
    decision: "approved",
    decisionLabel: "DISETUJUI",
    decisionSub: "Diteruskan ke Admin LPPM",
    academicYear: "T.A. 2025/2026",
    yearCode: "2026",
    note: "Sesuai roadmap bidang kecerdasan artifisial prodi. Dataset citra lokal berpotensi menjadi luaran HKI tambahan.",
  },
  {
    id: "PTU-2026-002",
    code: "PTU-2026-002",
    scheme: "Penelitian Terapan",
    title:
      "Rancang Bangun Game Edukasi Bahasa Using untuk Siswa Sekolah Dasar",
    author: "Ahmad Fauzi, M.Kom.",
    decisionDate: "5 Feb 2026",
    decision: "rejected",
    decisionLabel: "DITOLAK",
    decisionSub: "Keputusan final",
    academicYear: "T.A. 2025/2026",
    yearCode: "2026",
    note: "Tema game edukasi tidak beririsan dengan tiga bidang roadmap riset unggulan prodi periode 2024-2028. Disarankan mengajukan pada skema pengabdian dengan mitra sekolah.",
  },
  {
    id: "PTU-2025-001",
    code: "PTU-2025-001",
    scheme: "Penelitian Terapan",
    title:
      "Audit Kematangan Keamanan Siber Layanan Publik Instansi Daerah Berbasis Kerangka Kerja NIST",
    author: "Dr. Bambang Irawan, M.Kom.",
    decisionDate: "18 Mar 2025",
    decision: "approved",
    decisionLabel: "DISETUJUI",
    decisionSub: "Diteruskan ke Admin LPPM",
    academicYear: "T.A. 2024/2025",
    yearCode: "2025",
    note: "Topik keamanan siber selaras roadmap bidang keamanan informasi. Keluaran HKI proses paten sudah termasuk dalam rencana.",
  },
  {
    id: "PKM-2025-002",
    code: "PKM-2025-002",
    scheme: "Pengabdian Mitra",
    title:
      "Digitalisasi UMKM Kerajinan Bambu Melalui Pelatihan E-Commerce Desa Sumberarum",
    author: "Dedi Hendrawan, M.Cs.",
    decisionDate: "15 Mar 2025",
    decision: "revised",
    decisionLabel: "MINTA REVISI",
    decisionSub: "Revisi disetujui setelah perbaikan",
    academicYear: "T.A. 2024/2025",
    yearCode: "2025",
    note: "Rencana anggaran pelatihan perlu dirinci per komponen dan durasi pendampingan diperpanjang agar mitra benar-benar bertransaksi di marketplace.",
  },
  {
    id: "PKM-2025-008",
    code: "PKM-2025-008",
    scheme: "Pengabdian Mitra",
    title:
      "Pelatihan Digital Marketing dan Pembukuan Kasir QRIS UMKM Lereng Ijen",
    author: "Dr. Bambang Irawan, M.Kom.",
    decisionDate: "10 Mar 2025",
    decision: "approved",
    decisionLabel: "DISETUJUI",
    decisionSub: "Diteruskan ke Admin LPPM",
    academicYear: "T.A. 2024/2025",
    yearCode: "2025",
    note: "Mitra paguyuban pedagang sudah bersurat resmi. Materi pelatihan digital marketing sesuai kompetensi prodi.",
  },
];
