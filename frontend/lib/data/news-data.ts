export interface NewsArticle {
  id: string;
  slug: string;
  kategori: string;
  filterCat: "penelitian" | "pengabdian" | "kkn";
  tanggal: string;
  penulis: string;
  views: number;
  judul: string;
  ringkasan: string;
  isi: string[];
  page: number;
  linkScholar?: string;
  linkPdf?: string;
}

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: "NEWS-004",
    slug: "NEWS-004",
    kategori: "Pengabdian",
    filterCat: "pengabdian",
    tanggal: "10 Feb 2026",
    penulis: "Tim Pengabdian Dosen TI",
    views: 142,
    judul:
      "Dosen TI Sukses Dampingi Digitalisasi Kasir & QRIS Paguyuban Kopi Lereng Ijen",
    ringkasan:
      "Tim pengabdian masyarakat STIKOM Banyuwangi melatih 25 pelaku UMKM olahan kopi di Desa Tamansari menggunakan aplikasi POS berbasis web lokal guna mempercepat pencatatan transaksi harian.",
    isi: [
      "Banyuwangi – Dosen Program Studi Teknik Informatika STIKOM PGRI Banyuwangi menggelar program pendampingan dan pelatihan bertajuk 'Akselerasi Digitalisasi UMKM Berbasis Point of Sale (POS) dan Transaksi Non-Tunai QRIS' bagi anggota Paguyuban Petani dan Pengolah Kopi di Kawasan Lereng Gunung Ijen, Desa Tamansari, Kecamatan Licin.",
      "Kegiatan pengabdian kepada masyarakat ini menyasar 25 pengusaha kopi rakyat yang selama ini masih mengandalkan pencatatan manual berbasis buku kas konvensional. Dalam pelatihan ini, tim dosen memperkenalkan sistem kasir berbasis web lokal yang dapat beroperasi offline maupun online pada perangkat smartphone atau tablet milik pengusaha.",
      "Ketua Tim Pengabdian, Arif Rahman Hakim, M.Kom., menjelaskan bahwa salah satu kendala utama UMKM lereng pegunungan adalah kestabilan koneksi internet. Oleh karena itu, aplikasi POS yang didiseminasikan dirancang dengan arsitektur Progressive Web App (PWA) yang tetap dapat mencatat penjualan saat sinyal seluler mengalami gangguan.",
      "Selain pembukuan kas otomatis, tim juga memfasilitasi pembuatan barcode QRIS nasional yang terafiliasi dengan rekening koperasi paguyuban. Inisiatif ini disambut antusias oleh para pelaku usaha karena wisatawan lokal maupun mancanegara yang berkunjung ke kawasan wisata Kawah Ijen semakin banyak yang bertransaksi secara digital.",
      "Kepala Desa Tamansari mengapresiasi kontribusi nyata akademisi STIKOM PGRI Banyuwangi dalam mendorong kemandirian ekonomi desa dan berharap kemitraan ini terus berlanjut melalui pendampingan branding dan pemasaran digital produk kopi kemasan di masa mendatang.",
    ],
    page: 1,
    linkScholar: "https://scholar.google.co.id",
  },
  {
    id: "NEWS-003",
    slug: "NEWS-003",
    kategori: "Penelitian",
    filterCat: "penelitian",
    tanggal: "28 Jan 2026",
    penulis: "Tim Riset Terapan Informatika",
    views: 285,
    judul:
      "Riset Computer Vision Deteksi Kematangan Buah Naga Banyuwangi Raih Hibah PTU",
    ringkasan:
      "Riset terapan unggulan yang dipimpin oleh tim dosen Manajemen Informatika berhasil mengembangkan prototipe sortasi otomatis buah naga berbasis embedded sistem berbiaya terjangkau.",
    isi: [
      "Banyuwangi – Tim peneliti STIKOM PGRI Banyuwangi berhasil meraih pendanaan Program Penelitian Terapan Unggulan (PTU) tahun anggaran 2026 melalui inovasi mesin pemilah kematangan buah naga otomatis berbasis Computer Vision dan kecerdasan buatan (AI).",
      "Kabupaten Banyuwangi sebagai salah satu sentra produksi buah naga terbesar di Jawa Timur sering menghadapi tantangan fluktuasi harga dan keterbatasan tenaga kerja pemilah pascapanen. Metode sortasi manual kerap menghasilkan inkonsistensi grading kualitas buah yang ditujukan untuk pasar ekspor.",
      "Prototipe yang dikembangkan mengintegrasikan kamera beresolusi tinggi dengan model deep learning Convolutional Neural Network (CNN) berbobot ringan, yang ditanamkan pada mikrokontroler embedded. Sistem ini mampu mengklasifikasikan tingkat kematangan buah naga menjadi tiga kategori (mentah, matang optimal, dan terlalu matang) hanya dalam durasi 0,8 detik per buah dengan tingkat akurasi mencapai 94,2%.",
      "Ketua tim peneliti menyatakan bahwa riset ini direncanakan memasuki tahap uji lapangan langsung di kelompok tani mitra Kecamatan Pesanggaran pada semester depan, sekaligus mempersiapkan pendaftaran hak cipta dan paten sederhana atas rancang bangun mekanis pemilah.",
      "LPPM STIKOM PGRI Banyuwangi terus mendorong riset terapan yang menjawab langsung problematika komoditas unggulan daerah, sehingga hasil riset tidak berhenti pada publikasi jurnal, melainkan dapat dihilirisasi ke masyarakat agribisnis Banyuwangi.",
    ],
    page: 1,
    linkScholar: "https://scholar.google.co.id",
  },
  {
    id: "NEWS-005",
    slug: "NEWS-005",
    kategori: "KKN",
    filterCat: "kkn",
    tanggal: "18 Jan 2026",
    penulis: "Pusat KKN & Pengabdian Desa",
    views: 198,
    judul:
      "Mahasiswa KKN Tematik STIKOM Luncurkan Sistem Pelayanan Terpadu Desa Cerdas",
    ringkasan:
      "Inovasi portal layanan administrasi surat desa dan digitalisasi posyandu terintegrasi berhasil diterapkan di 3 desa mitra wilayah Glagah dan Songgon oleh tim mahasiswa KKN.",
    isi: [
      "Banyuwangi – Menutup masa pengabdian Kuliah Kerja Nyata (KKN) Tematik Periode Genap, mahasiswa STIKOM PGRI Banyuwangi resmi menyerahkan aplikasi Sistem Pelayanan Terpadu Desa Cerdas kepada perangkat desa di Kecamatan Glagah dan Songgon.",
      "Aplikasi yang dirancang selama 45 hari masa penugasan di lapangan ini memuat dua modul utama: pertama, modul permohonan surat keterangan domisili dan pengantar desa mandiri berbasis form online, serta kedua, modul pencatatan digital status tumbuh kembang balita pada posyandu desa guna mendukung percepatan penurunan stunting.",
      "Koordinator mahasiswa KKN menjelaskan bahwa selama proses pengembangan, mahasiswa melakukan pendampingan intensif kepada perangkat desa dan kader posyandu agar operasional sistem dapat terus berjalan berkelanjutan pascapenarikan mahasiswa dari desa.",
      "Camat Glagah dalam sambutannya menyampaikan apresiasi mendalam atas dedikasi mahasiswa STIKOM PGRI Banyuwangi yang mampu mengawinkan kompetensi teknologi informasi dengan kebutuhan riil birokrasi pemerintahan desa.",
    ],
    page: 1,
  },
  {
    id: "NEWS-006",
    slug: "NEWS-006",
    kategori: "Penelitian",
    filterCat: "penelitian",
    tanggal: "08 Jan 2026",
    penulis: "Panitia Seminar LPPM",
    views: 320,
    judul:
      "Persiapan Seminar Nasional Teknologi Informasi & Komputer (SNTIK) 2026",
    ringkasan:
      "LPPM membuka pendaftaran pemakalah prosiding seminar nasional bertema akselerasi kecerdasan buatan terapan untuk ketahanan pangan dan ekonomi daerah.",
    isi: [
      "Banyuwangi – LPPM STIKOM PGRI Banyuwangi resmi mengumumkan agenda tahunan Seminar Nasional Teknologi Informasi dan Komputer (SNTIK) tahun 2026 yang akan digelar pada bulan Juli 2026 mendatang.",
      "Mengusung tema 'Akselerasi Kecerdasan Buatan Terapan dan Rekayasa Perangkat Lunak untuk Ketahanan Pangan serta Pemberdayaan Ekonomi Kreatif Daerah', seminar ini mengundang akademisi, peneliti, dan praktisi industri dari seluruh penjuru nusantara.",
      "Artikel ilmiah yang lolos seleksi double-blind peer review akan diterbitkan dalam Prosiding Nasional ber-ISBN serta artikel terpilih akan direkomendasikan masuk ke jurnal nasional terindeks SINTA 3 dan SINTA 4 yang terafiliasi dengan STIKOM Banyuwangi.",
      "Batas waktu pengumpulan naskah lengkap (Full Paper Submission) dibuka hingga 30 Mei 2026 melalui sistem Open Conference System (OCS) LPPM.",
    ],
    page: 2,
    linkScholar: "https://scholar.google.co.id",
  },
  {
    id: "NEWS-004B",
    slug: "NEWS-004B",
    kategori: "Pengabdian",
    filterCat: "pengabdian",
    tanggal: "22 Des 2025",
    penulis: "Kelompok Dosen Sistem Informasi",
    views: 110,
    judul:
      "Pelatihan Literasi Keamanan Data Pribadi bagi Komunitas Pemuda Banyuwangi",
    ringkasan:
      "Workshop interaktif mengenalkan langkah perlindungan akun digital, pencegahan rekayasa sosial (phishing), dan pencegahan jerat pinjaman daring ilegal.",
    isi: [
      "Banyuwangi – Mengantisipasi lonjakan kasus penipuan digital dan kebocoran identitas daring, tim dosen Program Studi Sistem Informasi STIKOM PGRI Banyuwangi menggelar workshop literasi keamanan siber bagi karang taruna dan komunitas pemuda kreatif.",
      "Materi yang diberikan mencakup teknik autentikasi multi-faktor (2FA), identifikasi taktik rekayasa sosial (phishing dan scam), hingga aspek perlindungan hukum data pribadi berdasarkan Undang-Undang Perlindungan Data Pribadi (UU PDP).",
      "Peserta juga diajak melakukan simulasi langsung pemeriksaan kebersihan kata sandi dan pengaturan privasi pada aplikasi media sosial serta dompet digital.",
    ],
    page: 2,
  },
  {
    id: "NEWS-005B",
    slug: "NEWS-005B",
    kategori: "KKN",
    filterCat: "kkn",
    tanggal: "15 Des 2025",
    penulis: "Tim KKN Mandiri Kemitraan",
    views: 95,
    judul:
      "Pendampingan Sertifikasi NIB dan Pembukuan Kas Digital UMKM oleh Mahasiswa KKN",
    ringkasan:
      "Sebanyak 40 UMKM kerajinan dan kuliner di Kecamatan Rogojampi berhasil mengantongi legalitas NIB melalui fasilitasi intensif mahasiswa KKN Kemitraan.",
    isi: [
      "Banyuwangi – Upaya penguatan legalitas usaha mikro di wilayah pedesaan Banyuwangi terus digencarkan. Sebanyak 40 pelaku UMKM di sentra kuliner dan kerajinan Kecamatan Rogojampi resmi memiliki Nomor Induk Berusaha (NIB) berbasis OSS RBA berkat pendampingan mahasiswa KKN STIKOM Banyuwangi.",
      "Dengan memiliki NIB, para pengusaha mikro kini lebih mudah mengakses permodalan perbankan rakyat serta program sertifikasi halal dan izin edar PIRT.",
      "Program kerja ini sekaligus melatih pemilik usaha memanfaatkan aplikasi kasir sederhana pada gawai mereka untuk memisahkan pencatatan keuangan pribadi dan usaha.",
    ],
    page: 2,
  },
];

export function getNewsBySlug(slug: string): NewsArticle | undefined {
  return NEWS_ARTICLES.find(
    (item) => item.slug.toLowerCase() === slug.toLowerCase() || item.id.toLowerCase() === slug.toLowerCase()
  );
}

export function getRelatedNews(currentId: string, limit = 4): NewsArticle[] {
  return NEWS_ARTICLES.filter((item) => item.id !== currentId).slice(0, limit);
}

