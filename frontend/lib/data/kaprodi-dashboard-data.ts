export interface KaprodiProposalQueueItem {
  id: string;
  code: string;
  scheme: string;
  title: string;
  author: string;
  members: string;
  submittedDate: string;
  statusText: string;
  statusVariant: "warning" | "success" | "danger" | "info";
  timeAgo: string;
}

export interface KaprodiRoadmapItem {
  domain: string;
  title: string;
  description: string;
}

export interface KaprodiDashboardData {
  stats: {
    antrean: number;
    disetujui: number;
    revisi: number;
    ditolak: number;
  };
  urgentAlert: {
    title: string;
    description: string;
    deadline: string;
  };
  periodBanner: {
    title: string;
    description: string;
    deadline: string;
  };
  roadmap: KaprodiRoadmapItem[];
  queueProposals: KaprodiProposalQueueItem[];
}

export const KAPRODI_DASHBOARD_DATA: KaprodiDashboardData = {
  stats: {
    antrean: 0,
    disetujui: 0,
    revisi: 0,
    ditolak: 0,
  },
  urgentAlert: {
    title: "Antrean Verifikasi Keilmuan",
    description: "Memuat data antrean verifikasi dari server…",
    deadline: "—",
  },
  periodBanner: {
    title: "Memuat periode aktif…",
    description: "",
    deadline: "—",
  },
  roadmap: [],
  queueProposals: [],
};

