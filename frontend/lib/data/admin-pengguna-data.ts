export type RoleType = 'Dosen' | 'Reviewer' | 'Kaprodi' | 'Admin';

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

export const INITIAL_CIVITAS_USERS: CivitasUser[] = [
  {
    id: 'USR-001',
    nama: 'Dr. Fajar Nugraha, M.Kom.',
    nidn: '0714087101',
    email: 'fajar.nugraha@stikom-bwi.ac.id',
    unit: 'Teknik Informatika',
    roles: ['Dosen', 'Reviewer'],
    status: 'Aktif',
    sesiTerakhir: 'Hari ini, 12:45',
    initials: 'FN',
  },
  {
    id: 'USR-002',
    nama: 'Dr. Bambang Irawan, S.Kom., M.Cs.',
    nidn: '0712058001',
    email: 'bambang.irawan@stikom-bwi.ac.id',
    unit: 'Teknik Informatika',
    roles: ['Kaprodi', 'Dosen', 'Reviewer'],
    status: 'Aktif',
    sesiTerakhir: 'Hari ini, 13:10',
    initials: 'BI',
  },
  {
    id: 'USR-003',
    nama: 'Prof. Dr. Ir. Budi Rahardjo, M.Sc.',
    nidn: 'EKST-001',
    email: 'budi.rahardjo@partner.ac.id',
    unit: 'Eksternal',
    roles: ['Reviewer'],
    status: 'Aktif',
    sesiTerakhir: 'Kemarin, 19:20',
    initials: 'BR',
  },
  {
    id: 'USR-004',
    nama: 'Siti Aminah, M.Kom.',
    nidn: '0725118702',
    email: 'siti.aminah@stikom-bwi.ac.id',
    unit: 'Sistem Informasi',
    roles: ['Dosen'],
    status: 'Aktif',
    sesiTerakhir: '21 Okt 2026',
    initials: 'SA',
  },
  {
    id: 'USR-005',
    nama: 'Bambang Wicaksono, S.Kom.',
    nidn: '198504122010011002',
    email: 'lppm@stikom-bwi.ac.id',
    unit: 'LPPM',
    roles: ['Admin'],
    status: 'Aktif',
    sesiTerakhir: 'Online Sekarang',
    initials: 'BW',
  },
];
