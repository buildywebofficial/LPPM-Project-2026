export interface StepperStep {
  order: string;
  name: string;
  meta: string;
  state: "completed" | "current" | "pending";
  highlight?: boolean;
}

export interface ReviewerNote {
  id: string;
  reviewerTag: string;
  statusText: string;
  statusVariant: "success" | "warning" | "danger" | "info";
  title: string;
  comment: string;
}

export interface VerificationNote {
  id: string;
  tahap: string;
  verifikatorNama: string;
  keputusan: string;
  statusVariant: "success" | "warning" | "danger" | "info";
  catatan: string;
  tanggal: string;
}

export interface AuditTrailItem {
  id: string;
  dotColor: "blue" | "amber" | "green";
  title: string;
  desc: string;
}

export interface ProposalDetail {
  id?: string;
  code: string;
  statusText: string;
  statusVariant: "warning" | "info" | "success" | "danger";
  deadlineText: string;
  title: string;
  scheme: string;
  submitDate: string;
  budget: string;
  driveLink: string;
  canRevise: boolean;
  hasEnteredReview: boolean;
  stepperSteps: StepperStep[];
  verificationNotes: VerificationNote[];
  reviewerNotes: ReviewerNote[];
  auditTrail: AuditTrailItem[];
  metadata: {
    ketua: string;
    anggotaDosen: string;
    mahasiswa: string;
    prodi: string;
    bidangFokus: string;
    durasi: string;
    pagu: string;
    targetLuaran: string;
  };
}

export const DEFAULT_PROPOSAL_DETAIL: ProposalDetail = {
  code: "—",
  statusText: "—",
  statusVariant: "info",
  deadlineText: "—",
  title: "—",
  scheme: "—",
  submitDate: "—",
  budget: "—",
  driveLink:
    "—",
  canRevise: false,
  hasEnteredReview: false,
  stepperSteps: [],
  verificationNotes: [],
  reviewerNotes: [],
  auditTrail: [],
  metadata: {
    ketua: "—",
    anggotaDosen: "—",
    mahasiswa: "—",
    prodi: "—",
    bidangFokus: "—",
    durasi: "—",
    pagu: "—",
    targetLuaran: "—",
  },
};

