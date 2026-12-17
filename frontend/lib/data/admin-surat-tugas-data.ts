export type STStatus = 'Belum Terbit' | 'Sudah Terbit';

export interface SuratTugasItem {
  id: string; // e.g. "PROP-2026-001"
  judul: string;
  skema: 'PDP' | 'PKM';
  skemaFull: string;
  pagu: string;
  danaDisetujui: string;
  danaNominal: number;
  pengusulNama: string;
  nidn: string;
  prodi: 'Teknik Informatika' | 'Sistem Informasi';
  statusST: STStatus;
  subStatus: string;
  hasSk?: boolean;
  nomorST?: string;
  tanggalTerbit?: string;
  driveUrl?: string;
}

export const INITIAL_SURAT_TUGAS_ITEMS: SuratTugasItem[] = [
  {
    id: 'PROP-2026-001',
    judul: 'Pengembangan Model Deteksi Penyakit Tanaman Cabai Rawit Menggunakan Algoritma Convolutional Neural Network',
    skema: 'PDP',
    skemaFull: 'Penelitian Dosen Pemula (PDP)',
    pagu: 'Rp 14.500.000',
    danaDisetujui: 'Rp 14.500.000',
    danaNominal: 14500000,
    pengusulNama: 'Rian Hidayat, M.Kom.',
    nidn: '0719028801',
    prodi: 'Teknik Informatika',
    statusST: 'Belum Terbit',
    subStatus: 'Menunggu Nomor ST',
  },
  {
    id: 'PROP-2026-005',
    judul: 'Pemberdayaan Digital Karang Taruna Desa Tamansari Melalui Pelatihan Manajemen Konten Wisata Berkelanjutan',
    skema: 'PKM',
    skemaFull: 'Pengabdian Kepada Masyarakat (PKM)',
    pagu: 'Rp 9.500.000',
    danaDisetujui: 'Rp 9.500.000',
    danaNominal: 9500000,
    pengusulNama: 'Siti Aminah, M.Kom.',
    nidn: '0725118702',
    prodi: 'Sistem Informasi',
    statusST: 'Belum Terbit',
    subStatus: 'Menunggu Nomor ST',
  },
  {
    id: 'PROP-2026-002',
    judul: 'Sistem Monitoring Kualitas Air Tambak Udang Vaname Berbasis Sensor IoT dan LoRaWAN di Pesisir Muncar',
    skema: 'PDP',
    skemaFull: 'Penelitian Dosen Pemula (PDP)',
    pagu: 'Rp 13.500.000',
    danaDisetujui: 'Rp 13.500.000',
    danaNominal: 13500000,
    pengusulNama: 'Budi Santoso, S.Kom., M.Kom.',
    nidn: '0709018401',
    prodi: 'Teknik Informatika',
    statusST: 'Sudah Terbit',
    subStatus: 'Terarsip di Google Drive',
    nomorST: '042/ST-LPPM/X/2026',
    tanggalTerbit: '2026-10-25',
    driveUrl: 'https://drive.google.com/file/d/1X-example-st-042/view',
  },
];
