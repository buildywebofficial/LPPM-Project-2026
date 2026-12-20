export interface KaprodiRiwayatItem {
  id: string;
  code: string;
  scheme: string;
  title: string;
  author: string;
  decisionDate: string;
  decision: "approved" | "revised" | "rejected";
  decisionLabel: string;
  decisionSub: string;
  academicYear: string;
  yearCode: string;
  note: string;
}

export const KAPRODI_RIWAYAT_DATA: KaprodiRiwayatItem[] = [];
