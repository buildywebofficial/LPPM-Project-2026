export interface KaprodiVerifikasiDetail {
  id: string;
  code: string;
  scheme: string;
  budget: string;
  title: string;
  author: string;
  nidn: string;
  prodi: string;
  members: string;
  entryDate: string;
  deadlineDate: string;
  driveLink: string;
  adminVerificationDate: string;
  abstract: string;
  roadmapChecks: {
    domain: string;
    description: string;
    passed?: boolean;
  }[];
}

export const KAPRODI_VERIFIKASI_DATA: Record<string, KaprodiVerifikasiDetail> = {};
