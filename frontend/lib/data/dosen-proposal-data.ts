export interface DosenProposal {
  id: string;
  code: string;
  academicYear: string;
  title: string;
  scheme: string;
  infoSub: string;
  submitDate: string;
  category: "Penelitian" | "Pengabdian" | "KKN";
  statusKey: "revisi" | "review" | "didanai" | "draft";
  statusText: string;
  statusSub: string;
  statusVariant: "warning" | "info" | "success" | "neutral";
  actionText: string;
  actionHref: string;
}

export const DOSEN_PROPOSALS_LIST: DosenProposal[] = [];

