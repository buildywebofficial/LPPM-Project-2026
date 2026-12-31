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
  ip?: string;
  userAgent?: string;
}

export interface AdminLogMetric {
  label: string;
  value: string | number;
  subtext: string;
  highlight?: boolean;
}

export const ADMIN_LOG_METRICS: AdminLogMetric[] = [
  {
    label: "Total Log Tercatat",
    value: "0",
    subtext: "Maks. 200 log terbaru dari basis data",
  },
  {
    label: "Aksi Verifikasi Berkas",
    value: "0",
    subtext: "Pemeriksaan kelengkapan proposal",
  },
  {
    label: "Penugasan Reviewer",
    value: "0",
    subtext: "Alokasi R1 & R2 independen",
  },
  {
    label: "Tindakan Penolakan",
    value: "0",
    subtext: "Catatan hasil penolakan usulan",
  },
];

export const ADMIN_LOG_ITEMS: AdminLogItem[] = [];

