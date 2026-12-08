export interface AdminProfilData {
  nama: string;
  nip: string;
  jabatan: string;
  unit: string;
  email: string;
  noHp: string;
  golongan: string;
  avatar: string | null;
  status: string;
  roles: string[];
  hakAkses: string;
}

export interface AdminDutyItem {
  id: number;
  title: string;
  description: string;
}

export interface AdminSessionHistoryItem {
  id: string;
  time: string;
  action: string;
  target: string;
  status: string;
  statusColor?: string;
}

export interface AdminMetricSummary {
  title: string;
  value: string;
  desc: string;
  highlightColor?: string;
}

export const DEFAULT_ADMIN_PROFIL: AdminProfilData = {
  nama: "—",
  nip: "—",
  jabatan: "—",
  unit: "—",
  email: "—",
  noHp: "—",
  golongan: "—",
  avatar: null,
  status: "—",
  roles: [],
  hakAkses: "—",
};

export const ADMIN_PROFILE_METRICS: AdminMetricSummary[] = [];

export const ADMIN_DUTIES: AdminDutyItem[] = [
  {
    id: 1,
    title: "Verifikasi Kelengkapan Administratif Usulan",
    description:
      "Memeriksa format lembar pengesahan, naskah proposal, dan tautan Google Drive dosen pengusul.",
  },
  {
    id: 2,
    title: "Penugasan Reviewer Ganda (Peer Review)",
    description:
      "Menentukan alokasi Reviewer 1 dan Reviewer 2 secara independen bebas benturan kepentingan (conflict of interest).",
  },
  {
    id: 3,
    title: "Penerbitan Surat Tugas (ST) Pelaksanaan Hibah",
    description:
      "Menerbitkan nomor surat resmi dan mencetak draf Surat Tugas (ST) pendanaan untuk disahkan oleh Ketua LPPM.",
  },
  {
    id: 4,
    title: "Pengelolaan Master Data Pengguna & Hak Akses",
    description:
      "Mengatur akun civitas akademika, reset kata sandi, aktivasi akun baru, dan peranan multi-role.",
  },
  {
    id: 5,
    title: "Publikasi Informasi & Pemeliharaan Log Audit",
    description:
      "Mengunggah pengumuman seleksi hibah ke portal publik serta memantau audit trail aktivitas sistem.",
  },
];

export const ADMIN_SESSION_HISTORY: AdminSessionHistoryItem[] = [];

