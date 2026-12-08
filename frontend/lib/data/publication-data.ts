export interface PartnerInfo {
  lokasi: string;
  peserta: string;
  durasi: string;
  mitra: string;
}

export interface PublicationArticle {
  id: string;
  journal: "jikom" | "abdikat";
  judul: string;
  penulis: string;
  volume: string;
  bulan?: string;
  tahun: string;
  halaman: string;
  doi: string;
  url: string;
  keywords: string;
  abstract: string;
  views: number;
  downloads: number;
  partnerInfo?: PartnerInfo;
}

export const PUBLICATION_METRICS = {
  jurnalSinta: "3",
  artikelNasional: "142+",
  prosidingSeminar: "85",
};

export const PUBLICATION_ARTICLES: PublicationArticle[] = [
  // ==========================================
  // JIKOM (Jurnal Ilmu Komputer · SINTA 4)
  // ==========================================
  {
    id: "JIKOM-2025-02",
    journal: "jikom",
    judul:
      "Klasifikasi Kualitas Citra Buah Naga Menggunakan Algoritma Support Vector Machine",
    penulis:
      "Dr. Hendra, M.Kom. (Penulis Utama), Rina Kusuma, M.Kom., Ahmad Fauzi",
    volume: "Vol. 8, No. 2",
    bulan: "Desember",
    tahun: "2025",
    halaman: "pp. 112–124",
    doi: "10.35870/jikom.v8i2.412",
    url: "https://doi.org/10.35870/jikom.v8i2.412",
    keywords:
      "Computer Vision, Support Vector Machine, Ekstraksi Fitur GLCM, Buah Naga Banyuwangi, Citra Digital",
    abstract:
      "Penelitian ini mengusulkan model klasifikasi otomatis tingkat kematangan dan kualitas buah naga merah (Hylocereus polyrhizus) lokal Banyuwangi berbasis pengolahan citra digital. Metode ekstraksi ciri menggunakan Color Moment pada ruang warna HSV untuk warna dan Gray Level Co-occurrence Matrix (GLCM) untuk tekstur permukaan kulit. Klasifikasi dilakukan menggunakan algoritma Support Vector Machine (SVM) dengan kernel Radial Basis Function (RBF). Pengujian pada 350 sampel citra menghasilkan tingkat akurasi rata-rata sebesar 92.4% dan F1-Score 91.8%, membuktikan keandalan model untuk diintegrasikan pada sistem pemilahan pascapanen petani buah naga di Banyuwangi.",
    views: 342,
    downloads: 118,
  },
  {
    id: "JIKOM-2025-01",
    journal: "jikom",
    judul:
      "Rancang Bangun Sistem Informasi Pelayanan Administrasi Desa Berbasis Web dan Arsitektur Microservices",
    penulis:
      "Wahyu Pratama, M.Cs. (Penulis Korespondensi), Dian Anggraini, S.Kom., M.T., Fajar Maulana",
    volume: "Vol. 8, No. 1",
    bulan: "Juni",
    tahun: "2025",
    halaman: "pp. 45–58",
    doi: "10.35870/jikom.v8i1.389",
    url: "https://doi.org/10.35870/jikom.v8i1.389",
    keywords:
      "Web Application, Microservices, E-Government Desa, RESTful API, Banyuwangi Smart Village",
    abstract:
      "Transformasi digital pelayanan publik di tingkat desa memerlukan sistem yang handal, modular, dan memiliki skalabilitas tinggi. Penelitian ini mengembangkan sistem informasi administrasi desa mandiri dengan arsitektur microservices terdistribusi untuk melayani permohonan surat keterangan, legalitas kependudukan, dan pengaduan warga secara daring. Evaluasi performa arsitektur menunjukkan peningkatan response time hingga 42% dibandingkan arsitektur monolitik konvensional dengan tingkat availability 99.8% pada pengujian stress test simulasi 500 concurrent request.",
    views: 289,
    downloads: 94,
  },
  {
    id: "JIKOM-2024-02",
    journal: "jikom",
    judul:
      "Penerapan Algoritma K-Nearest Neighbors (KNN) dalam Analisis Pola Kehadiran dan Retensi Mahasiswa",
    penulis: "Siti Nurhaliza, M.TI., Budi Santoso, M.Kom.",
    volume: "Vol. 7, No. 2",
    bulan: "Desember",
    tahun: "2024",
    halaman: "pp. 98–109",
    doi: "10.35870/jikom.v7i2.335",
    url: "https://doi.org/10.35870/jikom.v7i2.335",
    keywords:
      "Data Mining, K-Nearest Neighbors, Learning Analytics, Retensi Akademik, Prediksi Kelulusan",
    abstract:
      "Retensi mahasiswa merupakan indikator penting dalam akreditasi dan mutu institusi perguruan tinggi. Penelitian ini menerapkan algoritma K-Nearest Neighbors (KNN) untuk mengidentifikasi pola absensi dan capaian akademik semester awal guna mendeteksi potensi keterlambatan kelulusan maupun drop-out mahasiswa. Evaluasi model dengan 10-fold cross validation menghasilkan nilai presisi 88.6% dan recall 86.2% pada k=5 dengan metrik Euclidean Distance, memberikan sinyal intervensi dini bagi bagian konseling akademik.",
    views: 410,
    downloads: 156,
  },
  {
    id: "JIKOM-2024-01",
    journal: "jikom",
    judul:
      "Implementasi Algoritma Cryptographic AES-256 dan RSA pada Pertukaran Dokumen Berkas Akreditasi Institusi",
    penulis: "Arif Rahman Hakim, M.Kom., Muhammad Ridwan, S.Kom.",
    volume: "Vol. 7, No. 1",
    bulan: "Juni",
    tahun: "2024",
    halaman: "pp. 15–28",
    doi: "10.35870/jikom.v7i1.302",
    url: "https://doi.org/10.35870/jikom.v7i1.302",
    keywords:
      "Kriptografi Hybrid, AES-256, RSA, Keamanan Dokumen, Tanda Tangan Digital, Akreditasi Perguruan Tinggi",
    abstract:
      "Pertukaran dokumen akreditasi institusi dan borang evaluasi diri melalui jaringan publik rentan terhadap manipulasi dan penyadapan data berkas penting. Penelitian ini merancang skema kriptografi hybrid menggabungkan simetris AES-256 untuk enkripsi payload berkas PDF berukuran besar dan asimetris RSA-2048 untuk distribusi kunci sesi serta tanda tangan digital. Waktu komputasi enkripsi naskah rata-rata tercatat 182 ms tanpa penurunan integritas file hash SHA-256.",
    views: 231,
    downloads: 78,
  },

  // ==========================================
  // ABDIKAT (Jurnal Pengabdian Masyarakat)
  // ==========================================
  {
    id: "ABDIKAT-2025-02",
    journal: "abdikat",
    judul:
      "Pemberdayaan UMKM Kopi Lereng Ijen Melalui Pelatihan Digital Marketing dan Integrasi Pembayaran QRIS",
    penulis:
      "Dr. Bambang Irawan, M.Kom. (Ketua Tim Pengabdian), Siti Rahayu, M.Cs., Fajar Maulana",
    volume: "Vol. 5, No. 2",
    bulan: "November",
    tahun: "2025",
    halaman: "pp. 88–99",
    doi: "10.35870/abdikat.v5i2.215",
    url: "https://doi.org/10.35870/abdikat.v5i2.215",
    keywords:
      "Pemberdayaan UMKM, Kopi Banyuwangi, Digital Marketing, QRIS, Desa Wisata Tamansari",
    partnerInfo: {
      lokasi: "Desa Tamansari, Licin, Banyuwangi",
      peserta: "25 Petani Kopi & Pemilik Kedai",
      durasi: "4 Bulan (Juli – Oktober 2025)",
      mitra: "Paguyuban Kopi Sejahtera Lereng Ijen",
    },
    abstract:
      "Program kemitraan masyarakat ini bertujuan mendampingi pelaku usaha olahan kopi rakyat di Desa Tamansari dalam menghadapi tantangan era ekonomi non-tunai dan memperluas jangkauan pasar wisatawan. Tim dosen STIKOM PGRI Banyuwangi melakukan pendampingan intensif meliputi instalasi sistem POS kasir offline-first, pendaftaran barcode QRIS terpusat koperasi, serta optimalisasi konten foto katalog produk pada Google Business Profile dan media sosial. Hasil evaluasi program menunjukkan kenaikan omset transaksi digital mitra sebesar 34% dalam tiga bulan pasca-pelatihan.",
    views: 512,
    downloads: 182,
  },
  {
    id: "ABDIKAT-2025-01",
    journal: "abdikat",
    judul:
      "Peningkatan Literasi Keamanan Data Pribadi dan Etika Digital bagi Komunitas Pemuda Karang Taruna",
    penulis: "Rina Kusuma, M.Kom., Wahyu Pratama, M.Cs., Eko Prasetyo",
    volume: "Vol. 5, No. 1",
    bulan: "Mei",
    tahun: "2025",
    halaman: "pp. 32–43",
    doi: "10.35870/abdikat.v5i1.198",
    url: "https://doi.org/10.35870/abdikat.v5i1.198",
    keywords:
      "Keamanan Siber, UU PDP, Karang Taruna, Literasi Digital, Anti-Phishing, Banyuwangi",
    partnerInfo: {
      lokasi: "Kelurahan Sobo, Kec. Banyuwangi",
      peserta: "40 Anggota Karang Taruna & Remaja Masjid",
      durasi: "2 Bulan (Februari – Maret 2025)",
      mitra: "Forum Karang Taruna Wijaya Kusuma Sobo",
    },
    abstract:
      "Maraknya kasus penipuan rekayasa sosial (social engineering), pinjaman online ilegal, dan kebocoran identitas digital menuntut edukasi preventif bagi generasi muda. Program pengabdian ini menyelenggarakan lokakarya interaktif mengenai prinsip perlindungan data pribadi sesuai UU No. 27 Tahun 2022, teknik autentikasi multi-faktor (MFA), identifikasi tautan phishing berbahaya, dan etika komunikasi daring. Peningkatan pemahaman peserta terukur melalui pre-test dan post-test dengan skor kenaikan pemahaman rata-rata dari 52.4 menjadi 89.1.",
    views: 378,
    downloads: 120,
  },
  {
    id: "ABDIKAT-2024-02",
    journal: "abdikat",
    judul:
      "Digitalisasi Manajemen Inventaris dan Pemasaran Batik Tulis Osing Khas Banyuwangi Berbasis Katalog Digital",
    penulis: "Arif Rahman Hakim, M.Kom., Dian Anggraini, S.Kom., M.T.",
    volume: "Vol. 4, No. 2",
    bulan: "November",
    tahun: "2024",
    halaman: "pp. 74–86",
    doi: "10.35870/abdikat.v4i2.164",
    url: "https://doi.org/10.35870/abdikat.v4i2.164",
    keywords:
      "Batik Osing, Katalog Digital, E-Commerce Lokal, Manajemen Stok, Pelestarian Budaya",
    partnerInfo: {
      lokasi: "Desa Kemiren, Kec. Glagah, Banyuwangi",
      peserta: "30 Pengrajin Batik Tradisional Osing",
      durasi: "5 Bulan (Juni – Oktober 2024)",
      mitra: "Kelompok Perajin Batik Gajah Oling Kemiren",
    },
    abstract:
      "Batik tulis khas Osing Banyuwangi memiliki nilai filosofis luhur namun sering menghadapi kendala pencatatan stok motif unik dan ketergantungan pada pembeli fisik. Kegiatan pengabdian ini mengembangkan platform katalog digital berbasis barcode tag kain batik yang menyimpan cerita narasi motif khas seperti Gajah Oling, Kangkung Setingsing, dan Alas Coban. Selain itu, tim memberikan pelatihan pencatatan stok bahan pewarna alam dan transaksi daring. Hasil kegiatan menunjukkan pengrajin kini mampu mengelola inventaris secara mandiri dan melayani pesanan kolektor luar kota.",
    views: 446,
    downloads: 165,
  },
  {
    id: "ABDIKAT-2024-01",
    journal: "abdikat",
    judul:
      "Pelatihan Coding Dasar Scratch dan Robotika Edukatif Sederhana untuk Guru dan Siswa Sekolah Dasar Pesisir",
    penulis: "Dr. Hendra, M.Kom., Siti Nurhaliza, M.TI.",
    volume: "Vol. 4, No. 1",
    bulan: "Mei",
    tahun: "2024",
    halaman: "pp. 18–30",
    doi: "10.35870/abdikat.v4i1.142",
    url: "https://doi.org/10.35870/abdikat.v4i1.142",
    keywords:
      "Computational Thinking, Scratch, Robotika Edukatif, STEM, Sekolah Dasar Pesisir",
    partnerInfo: {
      lokasi: "Muncar, Banyuwangi",
      peserta: "18 Guru Kelas & 50 Siswa SD",
      durasi: "3 Bulan (Januari – Maret 2024)",
      mitra: "Gugus Sekolah Dasar Pesisir Muncar Mandiri",
    },
    abstract:
      "Kesenjangan literasi komputasi antara sekolah perkotaan dan kawasan pesisir menjadi latar belakang pelaksanaan program pengabdian ini. Tim akademisi mengenalkan pengenalan berpikir komputasional (computational thinking) dan algoritma visual menggunakan aplikasi Scratch for Kids serta perakitan kit robotika miniatur berbasis sensor inframerah sederhana. Evaluasi pembelajaran menunjukkan antusiasme siswa yang sangat tinggi dalam menyelesaikan tantangan labirin logika serta peningkatan kepercayaan diri guru dalam mengintegrasikan media ajar digital di kelas.",
    views: 320,
    downloads: 105,
  },
];

