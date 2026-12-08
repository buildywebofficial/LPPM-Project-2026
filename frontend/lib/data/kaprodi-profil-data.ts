export interface KaprodiProfilData {
  nama: string;
  nidn: string;
  jabatan: string;
  prodi: string;
  email: string;
  noHp: string;
  homebase: string;
  wewenang: string;
  avatar: string | null;
  statusDosen?: string;
  roles?: string[];
}

export const DEFAULT_KAPRODI_PROFIL: KaprodiProfilData = {
  nama: "—",
  nidn: "—",
  jabatan: "—",
  prodi: "—",
  email: "—",
  noHp: "—",
  homebase: "—",
  wewenang:
    "—",
  avatar: null,
  statusDosen: "—",
  roles: [],
};
