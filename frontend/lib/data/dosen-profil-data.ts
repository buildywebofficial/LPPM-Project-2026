export interface DosenProfilData {
  nama: string;
  nidn: string;
  prodi: string;
  jabatan: string;
  email: string;
  noHp: string;
  avatar: string | null;
  statusDosen: string;
  homebase: string;
  roles?: string[];
}

export const DEFAULT_DOSEN_PROFIL: DosenProfilData = {
  nama: "—",
  nidn: "—",
  prodi: "—",
  jabatan: "—",
  email: "—",
  noHp: "—",
  avatar: null,
  statusDosen: "—",
  homebase: "—",
  roles: [],
};

export const PRODI_OPTIONS = [
  "S1 Teknik Informatika",
  "D3 Manajemen Informatika",
];

export const JABATAN_OPTIONS = [
  "Tenaga Pengajar",
  "Asisten Ahli",
  "Lektor",
  "Lektor - Ketua Program Studi TI",
  "Lektor Kepala",
  "Guru Besar",
];

export interface HistoriUsulanItem {
  id: string;
  kode: string;
  tahun: string;
  semester: string;
  judul: string;
  luaran: string;
  skema: "PTU" | "PDP" | "PKM";
  skemaLabel: string;
  peran: string;
  isKetua: boolean;
  status: "aktif" | "selesai";
  statusLabel: string;
  statusVariant: "warning" | "success" | "info";
  anggaran: string;
  sumberDana: string;
  abstrak?: string;
}

export const HISTORI_USULAN_DOSEN: HistoriUsulanItem[] = [];
