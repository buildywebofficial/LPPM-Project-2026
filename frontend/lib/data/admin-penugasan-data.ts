export interface ReviewerOption {
  id: string;
  nama: string;
  nidn: string;
  bidangKeahlian: string;
  tipe: "Internal" | "Eksternal";
  institusi?: string;
  bebanAktif: number;
}

export interface ProposalPenugasan {
  id: string;
  kode: string;
  skema: string;
  pagu: string;
  judul: string;
  pengusulNama: string;
  pengusulNidn: string;
  prodi: string;
  bidangFokus: string;
  statusAlokasi: "Belum Ditugaskan" | "Sudah Ditugaskan";
  statusNote: string;
  disetujuiKaprodiInfo: string;
  reviewer1?: string;
  reviewer2?: string;
  deadline?: string;
  catatanKhusus?: string;
  dokumenLink?: string;
}

export const REVIEWER_LIST: ReviewerOption[] = [];

export const ADMIN_PENUGASAN_PROPOSALS: ProposalPenugasan[] = [
  {
    id: "PROP-2026-004",
    kode: "PROP-2026-004",
    skema: "PDP",
    pagu: "Rp 14.500.000",
    judul: "Implementasi Computer Vision Deteksi Kematangan Buah Naga Banyuwangi Menggunakan Arsitektur MobileNetV3",
    pengusulNama: "Dr. Fajar Nugraha, M.Kom.",
    pengusulNidn: "0714087101",
    prodi: "Teknik Informatika",
    bidangFokus: "AI & Computer Vision",
    statusAlokasi: "Belum Ditugaskan",
    statusNote: "Butuh 2 Reviewer",
    disetujuiKaprodiInfo: "Disetujui Kaprodi TI (21 Okt 2026)",
    dokumenLink: "https://drive.google.com/file/d/1X-example-kopi-robusta-2026/view",
  },
  {
    id: "PROP-2026-007",
    kode: "PROP-2026-007",
    skema: "PDP",
    pagu: "Rp 12.000.000",
    judul: "Rancang Bangun Sistem Informasi Distribusi Pupuk Subsidi Berbasis Geo-Tagging untuk Petani Banyuwangi",
    pengusulNama: "Nanda Pramudita, S.Kom., M.Cs.",
    pengusulNidn: "0722058902",
    prodi: "Sistem Informasi",
    bidangFokus: "Sistem Enterprise & GIS",
    statusAlokasi: "Belum Ditugaskan",
    statusNote: "Butuh 2 Reviewer",
    disetujuiKaprodiInfo: "Disetujui Kaprodi SI (20 Okt 2026)",
    dokumenLink: "https://drive.google.com/file/d/1Y-example-pintu-air-2026/view",
  },
  {
    id: "PROP-2026-011",
    kode: "PROP-2026-011",
    skema: "PKM",
    pagu: "Rp 8.500.000",
    judul: "Pendampingan Digitalisasi Pemasaran dan Pembukuan Keuangan Digital bagi UMKM Olahan Kopi Desa Gombengsari",
    pengusulNama: "Hendra Wijaya, S.T., M.Kom.",
    pengusulNidn: "0718038501",
    prodi: "Teknik Informatika",
    bidangFokus: "Digital Marketing UMKM",
    statusAlokasi: "Belum Ditugaskan",
    statusNote: "Butuh 2 Reviewer",
    disetujuiKaprodiInfo: "Disetujui Kaprodi TI (21 Okt 2026)",
    dokumenLink: "https://drive.google.com/file/d/1Z-example-tani-kopi-2026/view",
  },
  {
    id: "PROP-2026-002",
    kode: "PROP-2026-002",
    skema: "PDP",
    pagu: "Rp 15.000.000",
    judul: "Sistem Monitoring Kualitas Air Tambak Udang Vaname Berbasis Sensor IoT dan LoRaWAN di Pesisir Muncar",
    pengusulNama: "Budi Santoso, S.Kom., M.Kom.",
    pengusulNidn: "0709018401",
    prodi: "Teknik Informatika",
    bidangFokus: "IoT & Jaringan Sensor",
    statusAlokasi: "Sudah Ditugaskan",
    statusNote: "Dalam Evaluasi",
    disetujuiKaprodiInfo: "Disetujui Kaprodi TI (19 Okt 2026)",
    reviewer1: "Dr. Eng. Dian Purnamasari, M.T.",
    reviewer2: "Prof. Dr. Ir. Budi Rahardjo (Eksternal)",
    deadline: "28 Okt 2026",
    dokumenLink: "https://drive.google.com/file/d/1W-example-sentimen-2026/view",
  },
];
