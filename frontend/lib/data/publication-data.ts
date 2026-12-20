export interface PartnerInfo {
  lokasi: string;
  peserta: string;
  durasi: string;
  mitra: string;
}

export interface PublicationArticle {
  id: string;
  journal: "jikom" | "abdikat";
  judul: string;
  penulis: string;
  volume: string;
  bulan?: string;
  tahun: string;
  halaman: string;
  doi: string;
  url: string;
  keywords: string;
  abstract: string;
  views: number;
  downloads: number;
  partnerInfo?: PartnerInfo;
}

export const PUBLICATION_METRICS = {
  jurnalSinta: "0",
  artikelNasional: "0",
  prosidingSeminar: "0",
};

export const PUBLICATION_ARTICLES: PublicationArticle[] = [];

