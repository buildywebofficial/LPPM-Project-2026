export interface AdminMetricItem {
  label: string;
  value: number | string;
  subtext: string;
}

export interface AdminQueueItem {
  id: string;
  code: string;
  type: "verifikasi" | "reviewer" | "dokumen";
  title: string;
  author: string;
  nidn: string;
  prodi: string;
  metaSubtext: string;
  status: "warning" | "info" | "success";
  statusLabel: string;
  statusNote: string;
  actionText: string;
  actionHref: string;
  actionType: "primary" | "secondary";
}

export const ADMIN_KPI_METRICS: AdminMetricItem[] = [
  {
    label: "Verifikasi Administrasi",
    value: "0",
    subtext: "Berkas baru menunggu verifikasi format & izin Google Drive",
  },
  {
    label: "Siap Alokasi Reviewer",
    value: "0",
    subtext: "Disetujui Kaprodi TI/SI, siap ditugaskan Reviewer 1 & 2",
  },
  {
    label: "Dalam Penilaian Review",
    value: "0",
    subtext: "Sedang dinilai secara independen oleh tim reviewer",
  },
  {
    label: "Siap Surat Tugas",
    value: "0",
    subtext: "Proposal resmi diterima, siap penerbitan Surat Tugas",
  },
];

export const ADMIN_QUEUE_ITEMS: AdminQueueItem[] = [];
