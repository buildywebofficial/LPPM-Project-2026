export interface KaprodiAntreanItem {
  id: string;
  code: string;
  academicYear: string;
  title: string;
  scheme: string;
  category: "Penelitian" | "Pengabdian" | "KKN";
  budget: string;
  author: string;
  entryDate: string;
  deadlineDate: string;
  status: "menunggu" | "proses";
  statusText: string;
  statusVariant: "warning" | "info" | "success" | "danger";
}

export const KAPRODI_ANTREAN_DATA: KaprodiAntreanItem[] = [];

