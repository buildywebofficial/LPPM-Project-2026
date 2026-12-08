export interface ReviewerAssignmentItem {
  id: string;
  code: string;
  scheme: string;
  schemeCode: "PTU" | "PDP" | "PKM";
  assignedDate: string;
  title: string;
  leader: string;
  prodi: string;
  membersInfo: string;
  proposalPdfUrl: string;
  budget: string;
  budgetSource: string;
  deadlineDate: string;
  daysRemaining: string;
  isUrgent?: boolean;
  status: "menunggu" | "proses" | "selesai";
  statusLabel: string;
  kegiatan: "Penelitian" | "Pengabdian" | "KKN";
  actionText: string;
  actionHref: string;
}

export const REVIEWER_ASSIGNMENTS: ReviewerAssignmentItem[] = [];
