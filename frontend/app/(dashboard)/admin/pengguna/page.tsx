import { Metadata } from 'next';
import { AdminPenggunaView } from './admin-pengguna-view';

export const metadata: Metadata = {
  title: 'Kelola Pengguna & Multi-Role · Admin LPPM STIKOM PGRI Banyuwangi',
  description:
    'Manajemen akun Single Sign-On (SSO), data civitas akademika, dan alokasi peran sistem LPPM.',
};

export default function AdminPenggunaPage() {
  return <AdminPenggunaView />;
}
