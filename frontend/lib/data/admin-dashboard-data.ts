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
    value: "4",
    subtext: "Berkas baru menunggu verifikasi format & izin Google Drive",
  },
  {
    label: "Siap Alokasi Reviewer",
    value: "3",
    subtext: "Disetujui Kaprodi TI/SI, siap ditugaskan Reviewer 1 & 2",
  },
  {
    label: "Dalam Penilaian Review",
    value: "6",
    subtext: "Sedang dinilai secara independen oleh tim reviewer",
  },
  {
    label: "Siap Surat Tugas",
    value: "5",
    subtext: "Proposal resmi diterima, siap penerbitan Surat Tugas",
  },
];

export const ADMIN_QUEUE_ITEMS: AdminQueueItem[] = [
  {
    id: "PTU-2026-018",
    code: "PTU-2026-018",
    type: "verifikasi",
    title:
      "Sistem Pengenalan Citra Penyakit Kopi Robusta Ijen Berbasis Vision Transformer",
    author: "Dr. Bambang Irawan, M.Kom.",
    nidn: "0714087101",
    prodi: "Teknik Informatika",
    metaSubtext: "Masuk: 18 Feb 2026",
    status: "warning",
    statusLabel: "Menunggu Verifikasi",
    statusNote: "Format berkas & link Drive",
    actionText: "Cek Berkas",
    actionHref: "/admin/verifikasi",
    actionType: "primary",
  },
  {
    id: "PDP-2026-022",
    code: "PDP-2026-022",
    type: "verifikasi",
    title: "Rancang Bangun Pintu Air Otomatis Irigasi Sawah Tenaga Surya",
    author: "Ahmad Fauzi, M.T.",
    nidn: "0722058902",
    prodi: "Teknik Informatika",
    metaSubtext: "Masuk: 19 Feb 2026",
    status: "warning",
    statusLabel: "Menunggu Verifikasi",
    statusNote: "Kelengkapan pengesahan",
    actionText: "Cek Berkas",
    actionHref: "/admin/verifikasi",
    actionType: "primary",
  },
  {
    id: "PTU-2026-004",
    code: "PTU-2026-004",
    type: "reviewer",
    title:
      "Penerapan Computer Vision Deteksi Kematangan Buah Naga Banyuwangi",
    author: "Dr. Bambang Irawan, M.Kom.",
    nidn: "0714087101",
    prodi: "Teknik Informatika",
    metaSubtext: "Disetujui Kaprodi TI",
    status: "info",
    statusLabel: "Siap Alokasi Reviewer",
    statusNote: "Tentukan Reviewer 1 & 2",
    actionText: "Tugaskan Reviewer",
    actionHref: "/admin/penugasan",
    actionType: "primary",
  },
  {
    id: "PTU-2026-001",
    code: "PTU-2026-001",
    type: "dokumen",
    title:
      "Audit Kematangan Cyber Security Layanan Publik Daerah Menggunakan Standar ISO/IEC 27005",
    author: "Rian Hidayat, M.Kom.",
    nidn: "0719028801",
    prodi: "Teknik Informatika",
    metaSubtext: "Skor Review: 462",
    status: "success",
    statusLabel: "Diterima · Siap Dokumen",
    statusNote: "Arsipkan Surat Tugas",
    actionText: "Terbitkan ST",
    actionHref: "/admin/surat-tugas",
    actionType: "secondary",
  },
];
