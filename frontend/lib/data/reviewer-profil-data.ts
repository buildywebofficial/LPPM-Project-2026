export interface ReviewerProfilData {
  nama: string;
  nidn: string;
  jabatan: string;
  prodi: string;
  email: string;
  noHp: string;
  homebase: string;
  kepakaran: string;
  avatar: string | null;
  statusDosen?: string;
  roles?: string[];
}

export const DEFAULT_REVIEWER_PROFIL: ReviewerProfilData = {
  nama: "—",
  nidn: "—",
  jabatan: "—",
  prodi: "—",
  email: "—",
  noHp: "—",
  homebase: "—",
  kepakaran: "—",
  avatar: null,
  statusDosen: "—",
  roles: [],
};
