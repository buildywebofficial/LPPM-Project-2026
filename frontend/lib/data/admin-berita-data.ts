export interface AdminNewsItem {
  id: string;
  judul: string;
  ringkasan: string;
  isi: string;
  kategori: "Penelitian" | "Pengabdian" | "KKN" | "Panduan" | "Pengumuman";
  status: "Tayang" | "Draft";
  penulis: string;
  tanggal: string;
  views: number;
  linkScholar?: string;
  linkPdf?: string;
}

export interface AdminPublicationItem {
  id: string;
  judul: string;
  penulis: string;
  jurnal: "jikom" | "abdikat" | "eksternal";
  kategori:
    | "SINTA 1"
    | "SINTA 2"
    | "SINTA 3"
    | "SINTA 4"
    | "PENGABDIAN"
    | "PROSIDING"
    | "INTERNASIONAL";
  venue: string;
  tahun: string;
  doi?: string;
  url?: string;
  keywords?: string;
  abstract?: string;
  isFeatured: boolean;
}

export interface AdminDocumentItem {
  id: string;
  nama: string;
  deskripsi: string;
  kategori: "Panduan" | "Templat" | "Pelaporan" | "Formulir" | "Regulasi";
  tahun: string;
  format: "PDF" | "DOCX" | "XLSX" | "ZIP";
  isHome: boolean;
  file: string;
}

export const INITIAL_ADMIN_NEWS: AdminNewsItem[] = [
  {
    id: "NEWS-001",
    judul:
      "Pengumuman Hasil Seleksi Administrasi Usulan Hibah Penelitian & PKM STIKOM PGRI Banyuwangi 2026",
    ringkasan:
      "Daftar resmi usulan proposal dosen yang lolos verifikasi berkas administratif dan diteruskan ke tahap penilaian reviewer independen...",
    isi: "LPPM STIKOM PGRI Banyuwangi resmi mengumumkan daftar proposal dosen yang telah memenuhi seluruh syarat kelengkapan administrasi format hibah edisi 2026. Seluruh berkas yang disetujui dialokasikan ke proses penugasan reviewer ganda.",
    kategori: "Pengumuman",
    status: "Tayang",
    penulis: "Admin LPPM",
    tanggal: "21 Okt 2026",
    views: 342,
    linkPdf: "https://drive.google.com/sample-sk-hasil",
  },
  {
    id: "NEWS-002",
    judul:
      "Buku Panduan Tata Cara Pengusulan Hibah Penelitian dan Pengabdian Edisi 2026",
    ringkasan:
      "Pedoman penyusunan RAB berbasis standar biaya masukan, format roadmap keilmuan, serta instruksi teknis pengusulan hibah institusi...",
    isi: "Pedoman resmi penyelenggaraan hibah internal kampus tahun 2026 telah diperbarui dengan skema pendanaan baru: Penelitian Dasar Pemula (PDP), Penelitian Terapan Unggulan (PTU), serta Program Kemitraan Masyarakat (PKM).",
    kategori: "Panduan",
    status: "Tayang",
    penulis: "Admin LPPM",
    tanggal: "15 Okt 2026",
    views: 618,
    linkPdf: "https://drive.google.com/sample-buku-panduan",
  },
  {
    id: "NEWS-003",
    judul:
      "Riset Computer Vision Deteksi Kematangan Buah Naga Banyuwangi Raih Pendanaan Terapan PTU",
    ringkasan:
      "Tim peneliti Teknik Informatika berhasil merancang prototipe deteksi optik real-time di perkebunan Pesanggaran dengan akurasi 91.4%...",
    isi: "Banyuwangi – Tim peneliti STIKOM PGRI Banyuwangi berhasil meraih pendanaan Program Penelitian Terapan Unggulan (PTU) tahun anggaran 2026 melalui inovasi mesin pemilah kematangan buah naga otomatis berbasis Computer Vision dan kecerdasan buatan.",
    kategori: "Penelitian",
    status: "Tayang",
    penulis: "Admin LPPM",
    tanggal: "12 Okt 2026",
    views: 485,
    linkScholar: "https://scholar.google.co.id",
  },
  {
    id: "NEWS-004",
    judul:
      "Dosen TI Sukses Dampingi Digitalisasi Kasir & QRIS Paguyuban UMKM Kopi Lereng Ijen",
    ringkasan:
      "Program pendampingan adopsi POS berbasis web lokal dan pembukuan digital untuk 25 pelaku usaha olahan kopi Desa Tamansari...",
    isi: "Banyuwangi – Dosen Program Studi Teknik Informatika STIKOM PGRI Banyuwangi menggelar program pendampingan dan pelatihan bertajuk Akselerasi Digitalisasi UMKM Berbasis POS dan QRIS bagi paguyuban petani kopi di Desa Tamansari.",
    kategori: "Pengabdian",
    status: "Tayang",
    penulis: "Admin LPPM",
    tanggal: "08 Okt 2026",
    views: 312,
    linkScholar: "https://scholar.google.co.id",
  },
  {
    id: "NEWS-005",
    judul:
      "Pembekalan KKN Tematik Mahasiswa: Program Desa Cerdas dan Pelayanan Terpadu Posyandu Digital",
    ringkasan:
      "Materi pembekalan teknis konfigurasi website desa, pemetaan data kesehatan warga, dan etika pengabdian lapangan di desa mitra...",
    isi: "Materi pembekalan teknis konfigurasi website desa, pemetaan data kesehatan warga, dan etika pengabdian lapangan mahasiswa semester genap.",
    kategori: "KKN",
    status: "Draft",
    penulis: "Admin LPPM",
    tanggal: "Konsep",
    views: 0,
  },
];

export const INITIAL_ADMIN_PUBLICATIONS: AdminPublicationItem[] = [
  {
    id: "PUB-001",
    judul:
      "Klasifikasi Kualitas Citra Buah Naga Menggunakan Algoritma Support Vector Machine",
    penulis:
      "Dr. Hendra, M.Kom. (Penulis Utama), Rina Kusuma, M.Kom., Ahmad Fauzi",
    jurnal: "jikom",
    kategori: "SINTA 4",
    venue: "JIKOM · Vol. 8, No. 2 (Desember 2025)",
    tahun: "2025",
    doi: "10.35870/jikom.v8i2.412",
    url: "https://doi.org/10.35870/jikom.v8i2.412",
    isFeatured: true,
  },
  {
    id: "PUB-002",
    judul:
      "Rancang Bangun Sistem Informasi Pelayanan Administrasi Desa Berbasis Web dan Arsitektur Microservices",
    penulis: "Siti Nurhaliza, M.T., Eko Prasetyo, M.Kom.",
    jurnal: "jikom",
    kategori: "SINTA 4",
    venue: "JIKOM · Vol. 8, No. 1 (Juni 2025)",
    tahun: "2025",
    doi: "10.35870/jikom.v8i1.388",
    url: "https://doi.org/10.35870/jikom.v8i1.388",
    isFeatured: true,
  },
  {
    id: "PUB-003",
    judul:
      "Pemberdayaan Kelompok Tani Kopi Lereng Ijen Melalui Implementasi Smart Irrigation Berbasis IoT",
    penulis: "Dr. Bambang Irawan, M.Kom., Arif Rahman Hakim, M.Kom.",
    jurnal: "abdikat",
    kategori: "PENGABDIAN",
    venue: "ABDIKAT · Vol. 3, No. 2 (November 2025)",
    tahun: "2025",
    doi: "10.35870/abdikat.v3i2.215",
    url: "https://doi.org/10.35870/abdikat.v3i2.215",
    isFeatured: true,
  },
  {
    id: "PUB-004",
    judul:
      "Analisis Sentimen Ulasan Wisata Kawah Ijen Menggunakan Arsitektur Deep Learning BiLSTM",
    penulis: "Rian Hidayat, M.Kom., Dr. Eng. Dian Purnamasari",
    jurnal: "eksternal",
    kategori: "SINTA 3",
    venue: "JOINS · Vol. 9, No. 1 (Maret 2024)",
    tahun: "2024",
    doi: "10.25126/joins.v9i1.1042",
    url: "https://doi.org/10.25126/joins.v9i1.1042",
    isFeatured: false,
  },
];

export const INITIAL_ADMIN_DOCUMENTS: AdminDocumentItem[] = [
  {
    id: "DOC-001",
    nama: "Buku Panduan Penelitian dan Pengabdian LPPM Edisi XI Tahun 2026",
    deskripsi:
      "Pedoman operasional standar seluruh skema hibah riset dan pengabdian internal kampus",
    kategori: "Panduan",
    tahun: "2026",
    format: "PDF",
    isHome: true,
    file: "Buku_Panduan_LPPM_2026.pdf",
  },
  {
    id: "DOC-002",
    nama: "Panduan Penyusunan Proposal Penelitian & Pengabdian 2026",
    deskripsi:
      "Petunjuk teknis pengisian borang usulan, batasan anggaran RAB, dan luaran wajib",
    kategori: "Panduan",
    tahun: "2026",
    format: "PDF",
    isHome: true,
    file: "Panduan_Proposal_2026.pdf",
  },
  {
    id: "DOC-003",
    nama: "Template Format Usulan Proposal Penelitian 2026",
    deskripsi:
      "Struktur bab, sistematika penulisan, format rincian anggaran biaya (RAB) riset",
    kategori: "Templat",
    tahun: "2026",
    format: "DOCX",
    isHome: true,
    file: "Template_Proposal_Penelitian_2026.docx",
  },
  {
    id: "DOC-004",
    nama: "Template Format Usulan Pengabdian kepada Masyarakat (PkM) 2026",
    deskripsi:
      "Dilengkapi formulir kesediaan mitra sasaran dan surat pernyataan bebas intervensi",
    kategori: "Templat",
    tahun: "2026",
    format: "DOCX",
    isHome: true,
    file: "Template_Proposal_Pengabdian_2026.docx",
  },
  {
    id: "DOC-005",
    nama: "Format Laporan Kemajuan 50% dan Catatan Harian (Logbook)",
    deskripsi:
      "Format baku pertanggungjawaban monev tengah periode hibah internal",
    kategori: "Pelaporan",
    tahun: "2026",
    format: "DOCX",
    isHome: false,
    file: "Format_Laporan_Kemajuan_2026.docx",
  },
  {
    id: "DOC-006",
    nama: "Format Laporan Akhir 100% dan Ringkasan Eksekutif",
    deskripsi:
      "Format pelaporan final pelaksanaan hibah penelitian dan pengabdian institusi",
    kategori: "Pelaporan",
    tahun: "2026",
    format: "DOCX",
    isHome: false,
    file: "Format_Laporan_Akhir_2026.docx",
  },
  {
    id: "DOC-007",
    nama: "Surat Pernyataan Kesediaan Mitra Sasaran Pengabdian",
    deskripsi:
      "Formulir persetujuan kerja sama kelompok masyarakat/UMKM/desa mitra",
    kategori: "Formulir",
    tahun: "2026",
    format: "DOCX",
    isHome: false,
    file: "Surat_Pernyataan_Mitra.docx",
  },
  {
    id: "DOC-008",
    nama: "Formulir Penilaian Rubrik Reviewer Proposal Riset",
    deskripsi:
      "Instrumen acuan pembobotan skor kelayakan usulan proposal bagi reviewer independen",
    kategori: "Formulir",
    tahun: "2026",
    format: "PDF",
    isHome: false,
    file: "Rubrik_Penilaian_Reviewer.pdf",
  },
  {
    id: "DOC-009",
    nama: "SK Rektor: Rencana Induk Riset (RIP) STIKOM 2025–2030",
    deskripsi:
      "Ketentuan arah roadmap fokus tema penelitian unggulan komputasi institusi",
    kategori: "Regulasi",
    tahun: "2025",
    format: "PDF",
    isHome: false,
    file: "SK_Rencana_Induk_Riset.pdf",
  },
  {
    id: "DOC-010",
    nama: "Standar Biaya Masukan (SBM) Honorarium & Operasional Riset",
    deskripsi:
      "Ketentuan plafon besaran biaya belanja bahan, transportasi, dan publikasi jurnal",
    kategori: "Regulasi",
    tahun: "2026",
    format: "PDF",
    isHome: false,
    file: "SBM_Operasional_Riset_2026.pdf",
  },
];

