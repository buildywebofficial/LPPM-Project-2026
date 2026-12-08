export interface ReviewerHistoryItem {
  id: string;
  code: string;
  year: string;
  scheme: string;
  schemeCode: "PTU" | "PDP" | "PKM";
  title: string;
  author: string;
  prodi: string;
  decision: "diterima" | "revisi" | "ditolak";
  decisionLabel: string;
  budget: string;
  date: string;
  strengths: string;
  notes: string;
}

export const REVIEWER_HISTORY_ITEMS: ReviewerHistoryItem[] = [
  {
    id: "PTU-2026-001",
    code: "PTU-2026-001",
    year: "2026",
    scheme: "Penelitian Terapan (PTU)",
    schemeCode: "PTU",
    title:
      "Audit Kematangan Cyber Security Layanan Publik Daerah Menggunakan Standar ISO/IEC 27005",
    author: "Dr. Bambang Irawan, M.Kom.",
    prodi: "TI",
    decision: "diterima",
    decisionLabel: "Diterima Penuh",
    budget: "Rp 24.000.000",
    date: "20 Okt 2026",
    strengths:
      "Metodologi audit ISO/IEC 27005 sangat komprehensif dan relevan dengan kebutuhan Dinas Kominfo Banyuwangi.",
    notes:
      "Pastikan kuesioner audit divalidasi oleh pakar sebelum disebarkan ke instansi.",
  },
  {
    id: "PKM-2025-008",
    code: "PKM-2025-008",
    year: "2025",
    scheme: "Pengabdian (PKM)",
    schemeCode: "PKM",
    title: "Pelatihan Digital Marketing & QRIS UMKM Lereng Ijen",
    author: "Dr. Bambang Irawan, M.Kom.",
    prodi: "TI",
    decision: "revisi",
    decisionLabel: "Diterima Revisi",
    budget: "Rp 10.000.000",
    date: "12 Agu 2025",
    strengths:
      "Keterlibatan mitra UMKM sangat nyata dan ada surat kesediaan kemitraan resmi.",
    notes:
      "Tambahkan modul materi evaluasi pasca pelatihan setelah 3 bulan kegiatan.",
  },
  {
    id: "PDP-2025-003",
    code: "PDP-2025-003",
    year: "2025",
    scheme: "Dosen Pemula (PDP)",
    schemeCode: "PDP",
    title:
      "Rancang Bangun Sistem Informasi Geografis Pemetaan Lokasi Rawan Bencana Longsor Kalipuro",
    author: "M. Zulfikar, M.Kom.",
    prodi: "TI",
    decision: "diterima",
    decisionLabel: "Diterima Penuh",
    budget: "Rp 15.000.000",
    date: "18 Mar 2025",
    strengths:
      "Pemanfaatan data spasial dan kerjasama dengan BPBD Banyuwangi sangat baik.",
    notes:
      "Format sitasi pustaka acuan perlu diperbarui ke APA style edisi 7.",
  },
  {
    id: "PDP-2024-012",
    code: "PDP-2024-012",
    year: "2024",
    scheme: "Dosen Pemula (PDP)",
    schemeCode: "PDP",
    title:
      "Optimasi Big Data Rekomendasi Destinasi Wisata Banyuwangi Menggunakan Algoritma Machine Learning",
    author: "Dr. Bambang Irawan, M.Kom.",
    prodi: "TI",
    decision: "diterima",
    decisionLabel: "Diterima Penuh",
    budget: "Rp 15.000.000",
    date: "05 Okt 2024",
    strengths: "Pemberdayaan sektor pariwisata Banyuwangi berbasis AI modern.",
    notes: "Lengkapi tabel perbandingan akurasi model baseline.",
  },
  {
    id: "PKM-2024-005",
    code: "PKM-2024-005",
    year: "2024",
    scheme: "Pengabdian (PKM)",
    schemeCode: "PKM",
    title:
      "Pemberdayaan Bank Sampah Sahabat Bumi Melalui Aplikasi PWA Smart Waste",
    author: "Anisa Rahmawati, M.Kom.",
    prodi: "SI",
    decision: "revisi",
    decisionLabel: "Diterima Revisi",
    budget: "Rp 10.000.000",
    date: "22 Apr 2024",
    strengths:
      "Ide aplikasi waste management sangat berdampak bagi kebersihan lingkungan.",
    notes:
      "Sertakan bukti MoU kerjasama bank sampah dalam lampiran berkas revisi.",
  },
];
