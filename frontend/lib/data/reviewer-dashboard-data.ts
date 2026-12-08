export interface ReviewerTaskItem {
  id: string;
  code: string;
  scheme: string;
  title: string;
  author: string;
  prodi: string;
  budget: string;
  deadline: string;
  daysLeft: string;
  isUrgent?: boolean;
  status: "menunggu" | "proses" | "selesai" | "revisi" | "ditolak";
  statusLabel: string;
  category: "Penelitian" | "Pengabdian" | "KKN";
  actionText: string;
  actionHref: string;
}

export const REVIEWER_METRICS = {
  totalAssigned: "—",
  inReview: "—",
  completed: "—",
  needRevision: "—",
  rejected: "—",
};

export const REVIEWER_DASHBOARD_TASKS: ReviewerTaskItem[] = [];
