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
  skema: 'PDP' | 'PKM' | 'KKN';
  skemaFull: string;
  pagu: string;
  paguNominal: number;
  pengusulNama: string;
  prodi: string;
  prodiKode?: string;
  reviewer1: ReviewerFeedback;
  reviewer2: ReviewerFeedback;
  statusKeputusan: KeputusanStatus;
  subStatus: string;
  plafonDisetujui: string;
  catatanBeritaAcara?: string;
}

export const INITIAL_MONITORING_PROPOSALS: ProposalMonitoringItem[] = [];
