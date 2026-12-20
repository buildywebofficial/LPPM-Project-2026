export interface ReviewerHistoryItem {
  id: string;
  code: string;
  year: string;
  scheme: string;
  schemeCode: "PTU" | "PDP" | "PKM";
  title: string;
  author: string;
  prodi: string;
  decision: "diterima" | "revisi" | "ditolak";
  decisionLabel: string;
  budget: string;
  date: string;
  strengths: string;
  notes: string;
}

export const REVIEWER_HISTORY_ITEMS: ReviewerHistoryItem[] = [];
