export type STStatus = 'Belum Terbit' | 'Sudah Terbit';

export interface SuratTugasItem {
  id: string; // e.g. "PROP-2026-001"
  judul: string;
  skema: 'PDP' | 'PKM' | 'KKN';
  skemaFull: string;
  pagu: string;
  danaDisetujui: string;
  danaNominal: number;
  pengusulNama: string;
  nidn: string;
  prodi: string;
  prodiKode?: string;
  statusST: STStatus;
  subStatus: string;
  nomorST?: string;
  tanggalTerbit?: string;
  driveUrl?: string;
  sumberDanaDefault?: 'INTERNAL' | 'EKSTERNAL' | 'MANDIRI';
  sumberDanaTersimpan?: 'INTERNAL' | 'EKSTERNAL' | 'MANDIRI' | null;
  jenisPendanaanLabel?: string;
  waktuPelaksanaanDefault?: string;
  anggotaDosenDefault?: Array<{ nama: string; nidn?: string }>;
  anggotaMahasiswaDefault?: Array<{ nama: string; nim: string; prodi?: string }>;
}

export const INITIAL_SURAT_TUGAS_ITEMS: SuratTugasItem[] = [];
