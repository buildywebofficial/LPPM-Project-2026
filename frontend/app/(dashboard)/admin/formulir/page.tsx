import { Metadata } from 'next';
import { AdminFormulirView } from './admin-formulir-view';

export const metadata: Metadata = {
  title: 'Konfigurasi Formulir Proposal · Admin LPPM STIKOM PGRI Banyuwangi',
  description:
    'Manajemen konfigurasi field formulir proposal dinamis untuk skema penelitian dan pengabdian.',
};

export default function AdminFormulirPage() {
  return <AdminFormulirView />;
}
