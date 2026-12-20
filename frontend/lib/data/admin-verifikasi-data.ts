export type SkemaType = "PTU" | "PDP" | "PKM";
export type ProdiType = "TI" | "MI";
export type StatusVerifikasi = "MENUNGGU" | "LOLOS" | "REVISI";

export interface ProposalVerifikasi {
  id: string;
  kode: string;
  tanggalMasuk: string;
  judul: string;
  pengusulNama: string;
  pengusulNidn: string;
  prodiCode: ProdiType;
  prodiNama: string;
  skemaCode: SkemaType;
  skemaNama: string;
  pagu: string;
  status: StatusVerifikasi;
  statusNote: string;
  driveLink: string;
  targetKaprodi?: ProdiType;
  catatanAdmin?: string;
}

export const ADMIN_VERIFIKASI_ITEMS: ProposalVerifikasi[] = [];
