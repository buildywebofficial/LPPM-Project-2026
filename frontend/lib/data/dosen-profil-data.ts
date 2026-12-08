export interface DosenProfilData {
  nama: string;
  nidn: string;
  prodi: string;
  jabatan: string;
  email: string;
  noHp: string;
  avatar: string | null;
  statusDosen: string;
  homebase: string;
  roles?: string[];
}

export const DEFAULT_DOSEN_PROFIL: DosenProfilData = {
  nama: "—",
  nidn: "—",
  prodi: "—",
  jabatan: "—",
  email: "—",
  noHp: "—",
  avatar: null,
  statusDosen: "—",
  homebase: "—",
  roles: [],
};

export const PRODI_OPTIONS = [
  "S1 Teknik Informatika",
  "D3 Manajemen Informatika",
];

export const JABATAN_OPTIONS = [
  "Tenaga Pengajar",
  "Asisten Ahli",
  "Lektor",
  "Lektor - Ketua Program Studi TI",
  "Lektor Kepala",
  "Guru Besar",
];

export interface HistoriUsulanItem {
  id: string;
  kode: string;
  tahun: string;
  semester: string;
  judul: string;
  luaran: string;
  skema: "PTU" | "PDP" | "PKM";
  skemaLabel: string;
  peran: string;
  isKetua: boolean;
  status: "aktif" | "selesai";
  statusLabel: string;
  statusVariant: "warning" | "success" | "info";
  anggaran: string;
  sumberDana: string;
  abstrak?: string;
}

export const HISTORI_USULAN_DOSEN: HistoriUsulanItem[] = [
  {
    id: "1",
    kode: "PKM-2025-008",
    tahun: "2025",
    semester: "T.A. 2025 Genap",
    judul: "Pelatihan Digital Marketing & QRIS UMKM Lereng Ijen",
    luaran: "Luaran: 1 Jurnal SINTA 2, 1 Hak Cipta PWA, 1 Modul",
    skema: "PKM",
    skemaLabel: "PKM Pengabdian",
    peran: "Ketua Pengusul",
    isKetua: true,
    status: "aktif",
    statusLabel: "Didanai Aktif (50%)",
    statusVariant: "warning",
    anggaran: "Rp 10.000.000",
    sumberDana: "Hibah Internal",
    abstrak:
      "Program PKM ini berfokus pada pendampingan 25 UMKM kuliner dan kerajinan di kawasan Lereng Gunung Ijen untuk mempercepat adopsi pembayaran non-tunai QRIS serta pemasaran digital melalui media sosial.",
  },
  {
    id: "2",
    kode: "PTU-2025-001",
    tahun: "2025",
    semester: "T.A. 2025 Ganjil",
    judul:
      "Audit Kematangan Cyber Security Layanan Publik Daerah Menggunakan Standar ISO/IEC 27005",
    luaran: "Luaran: 1 Prosiding IEEE Internasional, 1 Laporan Akhir 100%",
    skema: "PTU",
    skemaLabel: "Penelitian PTU",
    peran: "Ketua Pengusul",
    isKetua: true,
    status: "selesai",
    statusLabel: "Selesai 100%",
    statusVariant: "success",
    anggaran: "Rp 22.500.000",
    sumberDana: "Hibah Internal",
    abstrak:
      "Penelitian ini menganalisis postur keamanan siber portal layanan publik pemerintah daerah kabupaten Banyuwangi mengacu pada framework manajemen risiko ISO/IEC 27005.",
  },
  {
    id: "3",
    kode: "PDP-2024-012",
    tahun: "2024",
    semester: "T.A. 2024 Genap",
    judul:
      "Optimasi Big Data Rekomendasi Destinasi Wisata Banyuwangi Menggunakan Algoritma Machine Learning",
    luaran: "Luaran: 1 Jurnal SINTA 3, 1 Hak Cipta Perangkat Lunak",
    skema: "PDP",
    skemaLabel: "Penelitian PDP",
    peran: "Ketua Pengusul",
    isKetua: true,
    status: "selesai",
    statusLabel: "Selesai 100%",
    statusVariant: "success",
    anggaran: "Rp 18.000.000",
    sumberDana: "Hibah Dikti",
    abstrak:
      "Penerapan model klasifikasi ulasan wisatawan berbasis Support Vector Machine dan Random Forest untuk memberikan rekomendasi rute wisata secara presisi.",
  },
  {
    id: "4",
    kode: "PKM-2023-005",
    tahun: "2023",
    semester: "T.A. 2023 Ganjil",
    judul:
      "Digitalisasi Tata Kelola Administrasi Kependudukan Desa Berbasis Open Source di Kecamatan Licin",
    luaran: "Luaran: 1 Jurnal Pengabdian SINTA 4, 1 Buku Pedoman Desa",
    skema: "PKM",
    skemaLabel: "PKM Pengabdian",
    peran: "Anggota Dosen",
    isKetua: false,
    status: "selesai",
    statusLabel: "Selesai 100%",
    statusVariant: "success",
    anggaran: "Rp 9.500.000",
    sumberDana: "Hibah Internal",
    abstrak:
      "Instalasi dan pelatihan sistem administrasi surat-menyurat desa online untuk meningkatkan kecepatan pelayanan surat warga di balai desa.",
  },
  {
    id: "5",
    kode: "PDP-2022-004",
    tahun: "2022",
    semester: "T.A. 2022 Ganjil",
    judul:
      "Analisis Sentimen Opini Publik Media Sosial Terhadap Efektivitas Layanan Transportasi Publik",
    luaran: "Luaran: 1 Jurnal Ilmiah Terakreditasi SINTA 4",
    skema: "PDP",
    skemaLabel: "Penelitian PDP",
    peran: "Ketua Pengusul",
    isKetua: true,
    status: "selesai",
    statusLabel: "Selesai 100%",
    statusVariant: "success",
    anggaran: "Rp 15.000.000",
    sumberDana: "Hibah Internal",
    abstrak:
      "Penggalian data sentimen pengguna Twitter dan Instagram terkait kenyamanan angkutan umum kota berbasis Naive Bayes Classifier.",
  },
];


