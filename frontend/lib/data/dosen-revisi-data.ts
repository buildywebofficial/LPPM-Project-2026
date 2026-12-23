export interface RevisiReviewerNote {
  id: string;
  reviewerTag: string;
  aspect: string;
  statusText: string;
  statusVariant: "success" | "warning" | "danger" | "info";
  comment: string;
  defaultResponse: string;
  hint: string;
}

export interface RevisiProposalData {
  id?: string;
  code: string;
  title: string;
  scheme: string;
  deadlineText: string;
  deadlineWarning: string;
  reviewerNotes: RevisiReviewerNote[];
  defaultDriveLink: string;
}

export const DEFAULT_REVISI_DATA: RevisiProposalData = {
  code: "—",
  title: "—",
  scheme: "—",
  deadlineText: "—",
  deadlineWarning:
    "—",
  reviewerNotes: [],
  defaultDriveLink:
    "—",
};

