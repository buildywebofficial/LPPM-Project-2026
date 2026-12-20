export type LuaranKategori = "jurnal" | "hki" | "prosiding" | "buku";
export type LuaranStatus = "valid" | "pending" | "revision";

export interface LuaranItem {
  id: string;
  kategori: LuaranKategori;
  kategoriLabel: string;
  judul: string;
  proposalCode: string;
  proposalTitle: string;
  penerbitOrReg: string;
  detailPenerbit: string;
  buktiUrl: string;
  buktiLabel: string;
  status: LuaranStatus;
  statusText: string;
  statusVariant: "success" | "warning" | "danger" | "info";
  penulis: string;
  peran: string;
  verifikasiNotes?: string;
  submittedAt: string;
}

export const INITIAL_LUARAN_DATA: LuaranItem[] = [];

export const PROPOSAL_OPTIONS = [];

