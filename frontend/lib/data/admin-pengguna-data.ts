export type RoleType =
  | 'Dosen'
  | 'Reviewer'
  | 'Kaprodi'
  | 'Prodi'
  | 'Admin'
  | 'Ketua LPPM'
  | 'Ketua STIKOM';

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
  unit: UnitType;
  roles: RoleType[];
  status: UserStatus;
  sesiTerakhir: string;
  initials: string;
}

export const INITIAL_CIVITAS_USERS: CivitasUser[] = [];
