export interface ReviewerOption {
  id: string;
  nama: string;
  nidn: string;
  bidangKeahlian: string;
  tipe: "Internal" | "Eksternal";
  institusi?: string;
  bebanAktif: number;
}

export interface ProposalPenugasan {
  id: string;
  kode: string;
  skema: string;
  pagu: string;
  judul: string;
  pengusulNama: string;
  pengusulNidn: string;
  prodi: string;
  prodiKode?: string;
  bidangFokus: string;
  statusAlokasi: "Belum Ditugaskan" | "Sudah Ditugaskan";
  statusNote: string;
  disetujuiKaprodiInfo: string;
  reviewer1?: string;
  reviewer2?: string;
  deadline?: string;
  catatanKhusus?: string;
  dokumenLink?: string;
}

export const REVIEWER_LIST: ReviewerOption[] = [];
