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
    antrean: 3,
    disetujui: 5,
    revisi: 2,
    ditolak: 1,
  },
  urgentAlert: {
    title: "Antrean Verifikasi Keilmuan",
    description:
      "Ada 3 usulan proposal dosen Teknik Informatika yang menunggu verifikasi kesesuaian keilmuan sebelum 28 Februari 2026.",
    deadline: "28 Februari 2026",
  },
  periodBanner: {
    title: "Periode Verifikasi Keilmuan Proposal 2026 Berlangsung",
    description:
      "Tinjau kesesuaian tema usulan dosen dengan Roadmap Penelitian Teknik Informatika sebelum 20 Februari 2026. Usulan yang disetujui akan diteruskan ke Admin LPPM untuk penugasan reviewer independen.",
    deadline: "20 Februari 2026",
  },
  roadmap: [],
  queueProposals: [],
};

