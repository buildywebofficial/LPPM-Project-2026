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

export interface RevisiVerificationNote {
  id: string;
  tahap: string;
  verifikatorNama: string;
  keputusan: string;
  catatan: string;
  tanggal: string;
}

export interface RevisiProposalData {
  id?: string;
  code: string;
  title: string;
  scheme: string;
  source: "REVIEWER" | "VERIFIKASI";
  deadlineText: string;
  deadlineWarning: string;
  verificationNotes: RevisiVerificationNote[];
  reviewerNotes: RevisiReviewerNote[];
  defaultDriveLink: string;
}

export const DEFAULT_REVISI_DATA: RevisiProposalData = {
  code: "—",
  title: "—",
  scheme: "—",
  source: "VERIFIKASI",
  deadlineText: "—",
  deadlineWarning:
    "—",
  verificationNotes: [],
  reviewerNotes: [],
  defaultDriveLink:
    "—",
};

