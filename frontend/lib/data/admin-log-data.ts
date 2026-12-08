export interface AdminLogItem {
  id: string;
  time: string;
  fullTime: string;
  user: string;
  userRole: string;
  userFull: string;
  modul: string;
  aksi: "APPROVE" | "ASSIGN" | "GENERATE" | "LOGIN" | "REJECT" | "UPDATE";
  detail: string;
  target: string;
  ip: string;
  userAgent: string;
}

export interface AdminLogMetric {
  label: string;
  value: string | number;
  subtext: string;
  highlight?: boolean;
}

export const ADMIN_LOG_METRICS: AdminLogMetric[] = [
  {
    label: "Total Log Hari Ini",
    value: "124",
    subtext: "Tercatat di basis data audit",
  },
  {
    label: "Aksi Verifikasi Berkas",
    value: "18",
    subtext: "Pemeriksaan format proposal",
  },
  {
    label: "Penugasan Reviewer",
    value: "8",
    subtext: "Alokasi R1 & R2 independen",
  },
  {
    label: "Insiden Keamanan",
    value: "0",
    subtext: "Semua akses terautentikasi",
    highlight: true,
  },
];

export const ADMIN_LOG_ITEMS: AdminLogItem[] = [
  {
    id: "EVT-10248",
    time: "22 Okt 14:02",
    fullTime: "22 Okt 2026, 14:02:18 WIB",
    user: "Admin LPPM",
    userRole: "Staf Operasional",
    userFull: "Admin LPPM (NIP 198504122010011002)",
    modul: "Surat Tugas",
    aksi: "GENERATE",
    detail:
      "Menerbitkan Surat Tugas Pelaksanaan Riset No. 048/ST-LPPM/X/2026 untuk Rian Hidayat, M.Kom.",
    target: "PROP-2026-001",
    ip: "192.168.10.22",
    userAgent: "Chrome 128.0 (Windows 11)",
  },
  {
    id: "EVT-10247",
    time: "22 Okt 13:54",
    fullTime: "22 Okt 2026, 13:54:12 WIB",
    user: "Admin LPPM",
    userRole: "Staf Operasional",
    userFull: "Admin LPPM (NIP 198504122010011002)",
    modul: "Hasil Review",
    aksi: "APPROVE",
    detail:
      "Menetapkan status keputusan pleno Lolos Didanai (Plafon Rp 13.500.000) setelah rasionalisasi RAB.",
    target: "PROP-2026-002",
    ip: "192.168.10.22",
    userAgent: "Chrome 128.0 (Windows 11)",
  },
  {
    id: "EVT-10246",
    time: "22 Okt 13:46",
    fullTime: "22 Okt 2026, 13:46:58 WIB",
    user: "Admin LPPM",
    userRole: "Staf Operasional",
    userFull: "Admin LPPM (NIP 198504122010011002)",
    modul: "Penugasan Reviewer",
    aksi: "ASSIGN",
    detail:
      "Mengalokasikan Reviewer 1 (Dr. Eng. Dian P.) dan Reviewer 2 (Prof. Dr. Ir. Budi R.) batas waktu 29 Okt.",
    target: "PROP-2026-004",
    ip: "192.168.10.22",
    userAgent: "Chrome 128.0 (Windows 11)",
  },
  {
    id: "EVT-10245",
    time: "22 Okt 13:38",
    fullTime: "22 Okt 2026, 13:38:40 WIB",
    user: "Admin LPPM",
    userRole: "Staf Operasional",
    userFull: "Admin LPPM (NIP 198504122010011002)",
    modul: "Verifikasi Berkas",
    aksi: "APPROVE",
    detail:
      "Verifikasi administratif berkas proposal lengkap (5 poin ceklis terpenuhi) dan diteruskan ke Kaprodi TI.",
    target: "PROP-2026-004",
    ip: "192.168.10.22",
    userAgent: "Chrome 128.0 (Windows 11)",
  },
  {
    id: "EVT-10244",
    time: "22 Okt 13:25",
    fullTime: "22 Okt 2026, 13:25:04 WIB",
    user: "Dr. Bambang Irawan",
    userRole: "Kaprodi TI / Dosen",
    userFull: "Dr. Bambang Irawan (NIDN 0712058001)",
    modul: "SSO / Akun",
    aksi: "LOGIN",
    detail:
      "Login berhasil menggunakan Single Sign-On institusi via Google Workspace STIKOM.",
    target: "USR-002",
    ip: "192.168.1.105",
    userAgent: "Chrome 128.0 (Windows 11)",
  },
  {
    id: "EVT-10243",
    time: "22 Okt 11:10",
    fullTime: "22 Okt 2026, 11:10:45 WIB",
    user: "Admin LPPM",
    userRole: "Staf Operasional",
    userFull: "Admin LPPM (NIP 198504122010011002)",
    modul: "Verifikasi Berkas",
    aksi: "REJECT",
    detail:
      "Mengembalikan berkas proposal usulan karena format RAB tidak sesuai panduan hibah edisi 2026.",
    target: "PROP-2026-007",
    ip: "192.168.10.22",
    userAgent: "Chrome 128.0 (Windows 11)",
  },
  {
    id: "EVT-10242",
    time: "22 Okt 10:05",
    fullTime: "22 Okt 2026, 10:05:30 WIB",
    user: "Admin LPPM",
    userRole: "Staf Operasional",
    userFull: "Admin LPPM (NIP 198504122010011002)",
    modul: "SSO / Akun",
    aksi: "UPDATE",
    detail:
      "Memperbarui master hak akses peran penugasan reviewer ahli untuk Prof. Dr. Ir. Budi Rahardjo.",
    target: "USR-014",
    ip: "192.168.10.22",
    userAgent: "Chrome 128.0 (Windows 11)",
  },
];

