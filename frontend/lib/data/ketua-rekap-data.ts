export interface KetuaProdiMatrixRow {
  prodi: string;
  usulanMasuk: number;
  lolos: number;
  dalamPenilaian: number;
  tidakLolos: number;
  kelulusan: string;
  totalDana: string;
  targetSinta: string;
  targetHki: string;
  isTotal?: boolean;
}

export interface KetuaProposalDetail {
  id: string;
  year: string;
  prodi: "TI" | "MI";
  prodiName: string;
  schema: "Penelitian" | "Pengabdian" | "KKN";
  judul: string;
  ketua: string;
  nidn: string;
  score: string;
  scoreDetail: string;
  pagu: string;
  status: "didanai" | "proses" | "ditolak";
  statusLabel: string;
  abstract: string;
}

export const KETUA_REKAP_KPI = {
  totalUsulan: 0,
  lolos: 0,
  kelulusanRate: "—",
  dosen: 0,
  totalDana: "—",
  serapanRate: "—",
};

export const KETUA_PRODI_MATRIX: KetuaProdiMatrixRow[] = [];

export const KETUA_PROPOSALS_LIST: KetuaProposalDetail[] = [];

