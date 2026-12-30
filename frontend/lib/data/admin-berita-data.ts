export interface AdminNewsItem {
  id: string;
  slug?: string;
  judul: string;
  ringkasan: string;
  isi: string;
  kategori: "Penelitian" | "Pengabdian" | "KKN" | "Panduan" | "Pengumuman";
  status: "Tayang" | "Draft";
  penulis: string;
  tanggal: string;
  views: number;
  linkScholar?: string;
  linkPdf?: string;
}

export interface AdminPublicationItem {
  id: string;
  judul: string;
  penulis: string;
  jurnal: "jikom" | "abdikat" | "eksternal";
  kategori:
    | "SINTA 1"
    | "SINTA 2"
    | "SINTA 3"
    | "SINTA 4"
    | "PENGABDIAN"
    | "PROSIDING"
    | "INTERNASIONAL";
  venue: string;
  tahun: string;
  doi?: string;
  url?: string;
  keywords?: string;
  abstract?: string;
  isFeatured: boolean;
}

export interface AdminDocumentItem {
  id: string;
  nama: string;
  deskripsi: string;
  kategori: "Panduan" | "Templat" | "Pelaporan" | "Formulir" | "Regulasi";
  tahun: string;
  format: "PDF" | "DOCX" | "XLSX" | "ZIP";
  isHome: boolean;
  file: string;
}

export const INITIAL_ADMIN_NEWS: AdminNewsItem[] = [];

export const INITIAL_ADMIN_PUBLICATIONS: AdminPublicationItem[] = [];

export const INITIAL_ADMIN_DOCUMENTS: AdminDocumentItem[] = [];

