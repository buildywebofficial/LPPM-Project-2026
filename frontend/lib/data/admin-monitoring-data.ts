export type KeputusanStatus =
  | 'Lolos'
  | 'Revisi'
  | 'Menunggu Pleno'
  | 'Ditolak'
  | 'Belum Lengkap';

export type ReviewerRecommendation =
  | 'Setuju'
  | 'Revisi'
  | 'Ditolak'
  | 'Menunggu';

export interface ReviewerFeedback {
  nama: string;
  rekomendasi: ReviewerRecommendation;
  tanggal?: string;
  catatan?: string;
  batasWaktu?: string;
}

export interface ProposalMonitoringItem {
  id: string; // e.g. "PROP-2026-001"
  judul: string;
  skema: 'PDP' | 'PKM';
  skemaFull: string;
  pagu: string;
  paguNominal: number;
  pengusulNama: string;
  prodi: 'Teknik Informatika' | 'Sistem Informasi';
  reviewer1: ReviewerFeedback;
  reviewer2: ReviewerFeedback;
  statusKeputusan: KeputusanStatus;
  subStatus: string;
  plafonDisetujui: string;
  catatanBeritaAcara?: string;
}

export const INITIAL_MONITORING_PROPOSALS: ProposalMonitoringItem[] = [
  {
    id: 'PROP-2026-001',
    judul: 'Pengembangan Model Deteksi Penyakit Tanaman Cabai Rawit Menggunakan Algoritma Convolutional Neural Network',
    skema: 'PDP',
    skemaFull: 'Penelitian Dosen Pemula (PDP)',
    pagu: 'Rp 15.000.000',
    paguNominal: 15000000,
    pengusulNama: 'Rian Hidayat, M.Kom.',
    prodi: 'Teknik Informatika',
    reviewer1: {
      nama: 'Dr. Eng. Dian P.',
      rekomendasi: 'Setuju',
      tanggal: '22 Okt',
      catatan: 'Uraian metode dan arsitektur CNN sudah sangat terstruktur.'
    },
    reviewer2: {
      nama: 'Ir. H. Masruhin',
      rekomendasi: 'Setuju',
      tanggal: '23 Okt',
      catatan: 'Matriks pengujian di lapang perlu diperhatikan saat pelaporan kemajuan.'
    },
    statusKeputusan: 'Lolos',
    subStatus: 'Plafon: Rp 14.500.000',
    plafonDisetujui: 'Rp 14.500.000',
    catatanBeritaAcara: 'Rekomendasi disetujui penuh dengan penyesuaian efisiensi belanja perlengkapan komputasi.'
  },
  {
    id: 'PROP-2026-002',
    judul: 'Sistem Monitoring Kualitas Air Tambak Udang Vaname Berbasis Sensor IoT dan LoRaWAN di Pesisir Muncar',
    skema: 'PDP',
    skemaFull: 'Penelitian Dosen Pemula (PDP)',
    pagu: 'Rp 15.000.000',
    paguNominal: 15000000,
    pengusulNama: 'Budi Santoso, S.Kom., M.Kom.',
    prodi: 'Teknik Informatika',
    reviewer1: {
      nama: 'Dr. Eng. Dian P.',
      rekomendasi: 'Setuju',
      tanggal: '21 Okt',
      catatan: 'Topik IoT untuk tambak sangat relevan bagi petambak Muncar, revisi hanya pada modul daya baterai.'
    },
    reviewer2: {
      nama: 'Prof. Budi Rahardjo',
      rekomendasi: 'Ditolak',
      tanggal: '24 Okt',
      catatan: 'Pengeluaran alat sensor komersial terlalu dominan dibanding riset substansial, perlu rasionalisasi anggaran.'
    },
    statusKeputusan: 'Menunggu Pleno',
    subStatus: 'Agenda Sidang LPPM',
    plafonDisetujui: 'Rp 12.000.000',
    catatanBeritaAcara: 'Terdapat perbedaan rekomendasi (Setuju vs Tolak). Perlu diputuskan dalam sidang pleno LPPM bersama kaprodi.'
  },
  {
    id: 'PROP-2026-005',
    judul: 'Pemberdayaan Digital Karang Taruna Desa Tamansari Melalui Pelatihan Manajemen Konten Wisata Berkelanjutan',
    skema: 'PKM',
    skemaFull: 'Pengabdian Kepada Masyarakat (PKM)',
    pagu: 'Rp 10.000.000',
    paguNominal: 10000000,
    pengusulNama: 'Siti Aminah, M.Kom.',
    prodi: 'Sistem Informasi',
    reviewer1: {
      nama: 'Ir. H. Masruhin',
      rekomendasi: 'Setuju',
      tanggal: '23 Okt',
      catatan: 'Surat kesediaan mitra sangat lengkap dan jadwal terencana realistis.'
    },
    reviewer2: {
      nama: 'Dr. Achmad Jauhari',
      rekomendasi: 'Setuju',
      tanggal: '24 Okt',
      catatan: 'Sangat baik untuk penguatan promosi desa wisata Banyuwangi.'
    },
    statusKeputusan: 'Lolos',
    subStatus: 'Plafon: Rp 9.500.000',
    plafonDisetujui: 'Rp 9.500.000',
    catatanBeritaAcara: 'Disetujui dengan catatan koordinasi dengan pokdarwis setempat.'
  },
  {
    id: 'PROP-2026-003',
    judul: 'Penerapan Algoritma K-Nearest Neighbor untuk Klasifikasi Penerima Beasiswa Kartu Indonesia Pintar Kuliah',
    skema: 'PDP',
    skemaFull: 'Penelitian Dosen Pemula (PDP)',
    pagu: 'Rp 12.000.000',
    paguNominal: 12000000,
    pengusulNama: 'Anugrah Pratama, S.Kom., M.Cs.',
    prodi: 'Sistem Informasi',
    reviewer1: {
      nama: 'Dr. Siti Aminah',
      rekomendasi: 'Revisi',
      tanggal: '23 Okt',
      catatan: 'Perlu memperjelas parameter akurasi k-fold validation.'
    },
    reviewer2: {
      nama: 'Prof. Budi Rahardjo',
      rekomendasi: 'Menunggu',
      batasWaktu: '29 Okt'
    },
    statusKeputusan: 'Belum Lengkap',
    subStatus: 'Menunggu Telaah Reviewer 2',
    plafonDisetujui: 'Rp 0',
    catatanBeritaAcara: ''
  },
  {
    id: 'PROP-2026-004',
    judul: 'Optimalisasi Pemasaran Digital dan Standardisasi Kemasan Produk UMKM Olahan Ikan di Desa Grajagan',
    skema: 'PKM',
    skemaFull: 'Pengabdian Kepada Masyarakat (PKM)',
    pagu: 'Rp 10.000.000',
    paguNominal: 10000000,
    pengusulNama: 'Dedy Hidayat, M.Kom.',
    prodi: 'Teknik Informatika',
    reviewer1: {
      nama: 'Dr. Achmad Jauhari',
      rekomendasi: 'Revisi',
      tanggal: '22 Okt',
      catatan: 'Roadmap pendampingan perlu diperjelas pasca pelatihan kemasan.'
    },
    reviewer2: {
      nama: 'Ir. H. Masruhin',
      rekomendasi: 'Revisi',
      tanggal: '23 Okt',
      catatan: 'Perlu bukti surat izin dari asosiasi UMKM perikanan setempat.'
    },
    statusKeputusan: 'Revisi',
    subStatus: 'Perbaikan RAB & Mitra',
    plafonDisetujui: 'Rp 9.000.000',
    catatanBeritaAcara: 'Pengusul diminta mengunggah proposal revisi dan surat izin mitra maksimal 5 hari kerja.'
  },
  {
    id: 'PROP-2026-006',
    judul: 'Rancang Bangun Sistem Verifikasi Ijazah Digital Berbasis Private Blockchain Hyperledger Fabric',
    skema: 'PDP',
    skemaFull: 'Penelitian Dosen Pemula (PDP)',
    pagu: 'Rp 15.000.000',
    paguNominal: 15000000,
    pengusulNama: 'Hendra Wijaya, S.Kom., M.T.',
    prodi: 'Teknik Informatika',
    reviewer1: {
      nama: 'Dr. Eng. Dian P.',
      rekomendasi: 'Ditolak',
      tanggal: '20 Okt',
      catatan: 'Urgensi private blockchain untuk institusi berskala kecil belum terjustifikasi secara akademis.'
    },
    reviewer2: {
      nama: 'Prof. Budi Rahardjo',
      rekomendasi: 'Ditolak',
      tanggal: '21 Okt',
      catatan: 'Kurang memiliki kebaruan ilmiah (novelty), arsitektur meniru template repositori publik.'
    },
    statusKeputusan: 'Ditolak',
    subStatus: 'Tidak Memenuhi Syarat',
    plafonDisetujui: 'Rp 0',
    catatanBeritaAcara: 'Usulan tidak memenuhi standar kebaruan ilmiah dan urgensi riset STIKOM PGRI Banyuwangi.'
  }
];
