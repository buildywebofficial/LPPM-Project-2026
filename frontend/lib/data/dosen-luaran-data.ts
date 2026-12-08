export type LuaranKategori = "jurnal" | "hki" | "prosiding" | "buku";
export type LuaranStatus = "valid" | "pending" | "revision";

export interface LuaranItem {
  id: string;
  kategori: LuaranKategori;
  kategoriLabel: string;
  judul: string;
  proposalCode: string;
  proposalTitle: string;
  penerbitOrReg: string;
  detailPenerbit: string;
  buktiUrl: string;
  buktiLabel: string;
  status: LuaranStatus;
  statusText: string;
  statusVariant: "success" | "warning" | "danger" | "info";
  penulis: string;
  peran: string;
  verifikasiNotes?: string;
  submittedAt: string;
}

export const INITIAL_LUARAN_DATA: LuaranItem[] = [
  {
    id: "1",
    kategori: "jurnal",
    kategoriLabel: "Jurnal SINTA 2",
    judul:
      "Model Evaluasi Kesiapan UMKM dalam Adopsi QRIS di Wilayah Agrowisata Banyuwangi",
    proposalCode: "PKM-2025-008",
    proposalTitle: "Pelatihan Digital Marketing UMKM Lereng Ijen",
    penerbitOrReg: "Jurnal Sistem Informasi Indonesia (JSII)",
    detailPenerbit: "Vol. 11 No. 2 · ISSN: 2460-2302",
    buktiUrl: "https://drive.google.com/file/d/dummy-loa-sinta2",
    buktiLabel: "LoA & Naskah",
    status: "valid",
    statusText: "Valid Terverifikasi",
    statusVariant: "success",
    penulis: "Dr. Bambang Irawan, M.Kom., Siti Rahayu, M.Cs.",
    peran: "Penulis Korespondensi (Corresponding Author)",
    submittedAt: "12 Januari 2026",
    verifikasiNotes:
      "Naskah artikel dan Letter of Acceptance (LoA) telah dicek sesuai standar SINTA 2.",
  },
  {
    id: "2",
    kategori: "hki",
    kategoriLabel: "HKI Hak Cipta",
    judul:
      "Aplikasi Dasbor Manajemen Transaksi QRIS UMKM Berbasis Progressive Web Apps",
    proposalCode: "PKM-2025-008",
    proposalTitle: "Pelatihan Digital Marketing UMKM Lereng Ijen",
    penerbitOrReg: "DJKI Kemenkumham RI",
    detailPenerbit: "No. Reg: EC00202518420",
    buktiUrl: "https://drive.google.com/file/d/dummy-sertifikat-hki",
    buktiLabel: "Sertifikat",
    status: "valid",
    statusText: "Valid Terverifikasi",
    statusVariant: "success",
    penulis: "Dr. Bambang Irawan, M.Kom., Ahmad Fauzi, S.Kom.",
    peran: "Pencipta Utama",
    submittedAt: "20 Desember 2025",
    verifikasiNotes:
      "Sertifikat Hak Cipta dari Ditjen Kekayaan Intelektual Kemenkumham RI telah diverifikasi.",
  },
  {
    id: "3",
    kategori: "prosiding",
    kategoriLabel: "Prosiding Internasional",
    judul:
      "Security Risk Assessment Framework for Local E-Government Services Using ISO/IEC 27005",
    proposalCode: "PTU-2025-001",
    proposalTitle: "Audit Kematangan Cyber Security Layanan Publik Daerah",
    penerbitOrReg: "IEEE International Conference on Cybernetics 2025",
    detailPenerbit: "Bali, Indonesia · ISBN: 978-1-6654-xxxx",
    buktiUrl: "https://drive.google.com/file/d/dummy-paper-ieee",
    buktiLabel: "Draft & Regis",
    status: "pending",
    statusText: "Menunggu Validasi",
    statusVariant: "warning",
    penulis: "Dr. Bambang Irawan, M.Kom., Hendra Wijaya, M.T.",
    peran: "Penulis Pertama",
    submittedAt: "5 Februari 2026",
    verifikasiNotes:
      "Menunggu verifikasi bukti transfer registrasi seminar dan camera-ready paper IEEE oleh tim reviewer.",
  },
  {
    id: "4",
    kategori: "jurnal",
    kategoriLabel: "Jurnal SINTA 3",
    judul:
      "Analisis Sentimen Ulasan Destinasi Wisata Banyuwangi Menggunakan Support Vector Machine",
    proposalCode: "PDP-2024-012",
    proposalTitle: "Optimasi Big Data Pariwisata Daerah",
    penerbitOrReg: "Jurnal Teknologi Terapan (JTT)",
    detailPenerbit: "Status: Accepted / LoA Masuk",
    buktiUrl: "https://drive.google.com/file/d/dummy-jtt-draft",
    buktiLabel: "Naskah Draft",
    status: "revision",
    statusText: "Perlu Perbaikan Bukti",
    statusVariant: "danger",
    penulis: "Dr. Bambang Irawan, M.Kom.",
    peran: "Penulis Tunggal",
    submittedAt: "18 Januari 2026",
    verifikasiNotes:
      "Naskah yang diunggah masih berupa draf awal tanpa surat keterangan penerimaan (LoA) resmi. Harap unggah ulang berkas PDF yang memuat LoA dan naskah lengkap.",
  },
  {
    id: "5",
    kategori: "buku",
    kategoriLabel: "Buku / Modul",
    judul:
      "Modul Praktis Pembukuan Kas Digital dan Pemasaran Berbasis Media Sosial untuk Pelaku UMKM",
    proposalCode: "PKM-2025-008",
    proposalTitle: "Pelatihan Digital Marketing UMKM Lereng Ijen",
    penerbitOrReg: "LPPM STIKOM Press",
    detailPenerbit: "ISBN: 978-623-90812-4-1",
    buktiUrl: "https://drive.google.com/file/d/dummy-modul-pkm",
    buktiLabel: "Modul PDF",
    status: "valid",
    statusText: "Valid Terverifikasi",
    statusVariant: "success",
    penulis: "Dr. Bambang Irawan, M.Kom., Siti Rahayu, M.Cs.",
    peran: "Penulis Pertama",
    submittedAt: "30 November 2025",
    verifikasiNotes:
      "Buku ber-ISBN terbitan kampus telah diterima fisiknya di perpustakaan LPPM.",
  },
];

export const PROPOSAL_OPTIONS = [];

