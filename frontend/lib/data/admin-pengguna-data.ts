export type RoleType =
  | 'Dosen'
  | 'Reviewer'
  | 'Kaprodi'
  | 'Prodi'
  | 'Admin'
  | 'Ketua';

export type UserStatus = 'Aktif' | 'Nonaktif';

export type UnitType =
  | 'Teknik Informatika'
  | 'Sistem Informasi'
  | 'Eksternal'
  | 'LPPM';

export interface CivitasUser {
  id: string; // e.g. "USR-001"
  nama: string;
  nidn: string;
  email: string;
  unit: string;
  prodiKode?: string | null;
  roles: RoleType[];
  status: UserStatus;
  sesiTerakhir: string;
  initials: string;
  foto?: string | null;
}

export const INITIAL_CIVITAS_USERS: CivitasUser[] = [];
