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
    value: "0",
    subtext: "Tercatat di basis data audit",
  },
  {
    label: "Aksi Verifikasi Berkas",
    value: "0",
    subtext: "Pemeriksaan format proposal",
  },
  {
    label: "Penugasan Reviewer",
    value: "0",
    subtext: "Alokasi R1 & R2 independen",
  },
  {
    label: "Insiden Keamanan",
    value: "0",
    subtext: "Semua akses terautentikasi",
    highlight: true,
  },
];

export const ADMIN_LOG_ITEMS: AdminLogItem[] = [];

