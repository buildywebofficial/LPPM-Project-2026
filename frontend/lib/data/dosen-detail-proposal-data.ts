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

export interface AuditTrailItem {
  id: string;
  dotColor: "blue" | "amber" | "green";
  title: string;
  desc: string;
}

export interface ProposalDetail {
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
  stepperSteps: StepperStep[];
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
  stepperSteps: [],
  reviewerNotes: [],
  auditTrail: [],
  metadata: {
    ketua: "Dr. Bambang Irawan, M.Kom. (NIDN: 0714087101)",
    anggotaDosen: "Rina Wulandari, S.Kom., M.T. (NIDN: 0725038402)",
    mahasiswa: "Dimas Prasetyo, Fitri Ayu Ningsih (TI)",
    prodi: "S1 Teknik Informatika",
    bidangFokus: "Sistem Cerdas & Pengolahan Citra",
    durasi: "8 Bulan (1 Apr 2026 – 30 Nov 2026)",
    pagu: "Rp 14.500.000",
    targetLuaran: "Jurnal SINTA 3 + Hak Cipta Perangkat Lunak",
  },
};

