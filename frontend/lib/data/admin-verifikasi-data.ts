export type SkemaType = "PTU" | "PDP" | "PKM";
export type ProdiType = "TI" | "MI";
export type StatusVerifikasi = "MENUNGGU" | "LOLOS" | "REVISI";

export interface ProposalVerifikasi {
  id: string;
  kode: string;
  tanggalMasuk: string;
  judul: string;
  pengusulNama: string;
  pengusulNidn: string;
  prodiCode: ProdiType;
  prodiNama: string;
  skemaCode: SkemaType;
  skemaNama: string;
  pagu: string;
  status: StatusVerifikasi;
  statusNote: string;
  driveLink: string;
  targetKaprodi?: ProdiType;
  catatanAdmin?: string;
}

export const ADMIN_VERIFIKASI_ITEMS: ProposalVerifikasi[] = [
  {
    id: "PTU-2026-018",
    kode: "PTU-2026-018",
    tanggalMasuk: "18 Feb 2026",
    judul: "Sistem Pengenalan Citra Penyakit Kopi Robusta Ijen Berbasis Vision Transformer",
    pengusulNama: "Dr. Bambang Irawan, M.Kom.",
    pengusulNidn: "0714087101",
    prodiCode: "TI",
    prodiNama: "S1 Teknik Informatika",
    skemaCode: "PTU",
    skemaNama: "Penelitian Terapan Unggulan (PTU)",
    pagu: "Rp 15.000.000",
    status: "MENUNGGU",
    statusNote: "Format & Izin Drive",
    driveLink: "https://drive.google.com/file/d/1X-example-kopi-robusta-2026/view",
    targetKaprodi: "TI",
  },
  {
    id: "PDP-2026-022",
    kode: "PDP-2026-022",
    tanggalMasuk: "19 Feb 2026",
    judul: "Rancang Bangun Pintu Air Otomatis Irigasi Sawah Tenaga Surya",
    pengusulNama: "Ahmad Fauzi, M.T.",
    pengusulNidn: "0712088502",
    prodiCode: "TI",
    prodiNama: "S1 Teknik Informatika",
    skemaCode: "PDP",
    skemaNama: "Penelitian Dosen Pemula (PDP)",
    pagu: "Rp 7.500.000",
    status: "MENUNGGU",
    statusNote: "Cek Lembar TTD",
    driveLink: "https://drive.google.com/file/d/1Y-example-pintu-air-2026/view",
    targetKaprodi: "TI",
  },
  {
    id: "PKM-2026-009",
    kode: "PKM-2026-009",
    tanggalMasuk: "20 Feb 2026",
    judul: "Pemberdayaan Kelompok Tani Kopi Gombengsari Melalui E-Commerce Terpadu",
    pengusulNama: "Siti Nurhaliza, M.Kom.",
    pengusulNidn: "0725049001",
    prodiCode: "MI",
    prodiNama: "D3 Manajemen Informatika",
    skemaCode: "PKM",
    skemaNama: "Pengabdian Kemitraan (PKM)",
    pagu: "Rp 8.000.000",
    status: "MENUNGGU",
    statusNote: "Surat Mitra UMKM",
    driveLink: "https://drive.google.com/file/d/1Z-example-tani-kopi-2026/view",
    targetKaprodi: "MI",
  },
  {
    id: "PDP-2026-025",
    kode: "PDP-2026-025",
    tanggalMasuk: "20 Feb 2026",
    judul: "Analisis Sentimen Opini Publik Wisata Banyuwangi Menggunakan Model IndoBERT",
    pengusulNama: "Dedi Hendrawan, M.Cs.",
    pengusulNidn: "0709038803",
    prodiCode: "TI",
    prodiNama: "S1 Teknik Informatika",
    skemaCode: "PDP",
    skemaNama: "Penelitian Dosen Pemula (PDP)",
    pagu: "Rp 7.500.000",
    status: "MENUNGGU",
    statusNote: "Format Margin & Font",
    driveLink: "https://drive.google.com/file/d/1W-example-sentimen-2026/view",
    targetKaprodi: "TI",
  },
  {
    id: "PTU-2026-004",
    kode: "PTU-2026-004",
    tanggalMasuk: "15 Feb 2026",
    judul: "Penerapan Computer Vision Deteksi Kematangan Buah Naga Banyuwangi",
    pengusulNama: "Dr. Bambang Irawan, M.Kom.",
    pengusulNidn: "0714087101",
    prodiCode: "TI",
    prodiNama: "S1 Teknik Informatika",
    skemaCode: "PTU",
    skemaNama: "Penelitian Terapan Unggulan (PTU)",
    pagu: "Rp 15.000.000",
    status: "LOLOS",
    statusNote: "Diteruskan ke Kaprodi TI",
    driveLink: "https://drive.google.com/file/d/1N-example-buah-naga-2026/view",
    targetKaprodi: "TI",
  },
  {
    id: "PKM-2026-003",
    kode: "PKM-2026-003",
    tanggalMasuk: "14 Feb 2026",
    judul: "Peningkatan Keamanan Data Koperasi Nelayan Muncar Berbasis Cloud Storage",
    pengusulNama: "Hendra Wijaya, M.Kom.",
    pengusulNidn: "0718028704",
    prodiCode: "MI",
    prodiNama: "D3 Manajemen Informatika",
    skemaCode: "PKM",
    skemaNama: "Pengabdian Kemitraan (PKM)",
    pagu: "Rp 8.000.000",
    status: "REVISI",
    statusNote: "Izin Drive Terkunci",
    driveLink: "https://drive.google.com/file/d/1M-example-nelayan-2026/view",
    targetKaprodi: "MI",
    catatanAdmin: "Tautan berkas Google Drive masih meminta request access (privat). Mohon ubah perizinan menjadi 'Anyone with the link can view'.",
  },
];
