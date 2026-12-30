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
  nomorST?: string;
  tanggalTerbit?: string;
  driveUrl?: string;
  defaultWaktuPelaksanaan?: string;
  defaultTempat?: string;
  defaultAnggotaText?: string;
  anggotaDosen?: Array<{ nama: string; nidn: string; prodi?: string }>;
}

export const INITIAL_SURAT_TUGAS_ITEMS: SuratTugasItem[] = [];
