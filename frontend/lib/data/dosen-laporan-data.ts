export interface FundedProposalReport {
  code: string;
  title: string;
  scheme: string;
  category: "Penelitian" | "Pengabdian" | "KKN";
  fundingSource: string;
  approvedBudget: string;
  kemajuan: {
    driveLink: string;
    notes: string;
    status: string;
    statusVariant: "success" | "warning" | "info";
    submittedAt?: string;
  };
  akhir: {
    driveLink: string;
    notes: string;
    status: string;
    statusVariant: "success" | "warning" | "info";
    submittedAt?: string;
  };
}

export const FUNDED_PROPOSALS: FundedProposalReport[] = [];

