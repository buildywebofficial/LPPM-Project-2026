export type DocumentCategory =
  | "Panduan"
  | "Templat"
  | "Pelaporan"
  | "Formulir"
  | "Regulasi";

export interface OfficialDocument {
  id: string;
  nama: string;
  meta: string;
  kategori: DocumentCategory;
  tahun: string;
  format: "PDF" | "DOCX";
  file: string;
}

export const OFFICIAL_DOCUMENTS: OfficialDocument[] = [];

