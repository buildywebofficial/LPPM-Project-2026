export interface DosenStats {
  totalUsulan: number;
  totalUsulanSub: string;
  perluRevisi: number;
  perluRevisiSub: string;
  dalamPenilaian: number;
  dalamPenilaianSub: string;
  didanaiSelesai: number;
  didanaiSelesaiSub: string;
}

export interface HibahStage {
  id: string;
  stepNum: string;
  statusLabel: string;
  title: string;
  dateRange: string;
  state: "completed" | "active" | "upcoming";
}

export interface ActiveProposal {
  id: string;
  code: string;
  scheme: string;
  title: string;
  members: string;
  statusText: string;
  statusSub: string;
  statusVariant: "warning" | "info" | "success" | "danger";
  actionLabel: string;
  actionHref: string;
  statusAsli?: string;
}

export const DOSEN_STATS_DATA: DosenStats = {
  totalUsulan: 0,
  totalUsulanSub: "—",
  perluRevisi: 0,
  perluRevisiSub: "—",
  dalamPenilaian: 0,
  dalamPenilaianSub: "—",
  didanaiSelesai: 0,
  didanaiSelesaiSub: "—",
};

export const HIBAH_STAGES_DATA: HibahStage[] = [];

export const ACTIVE_PROPOSALS_DATA: ActiveProposal[] = [];

