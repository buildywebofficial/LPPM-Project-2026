import { Metadata } from 'next';
import { AdminSuratTugasView } from './admin-surat-tugas-view';

export const metadata: Metadata = {
  title: 'Penerbitan Surat Tugas',
  description:
    'Pencatatan nomor surat resmi serta pengarsipan berkas Surat Tugas (ST) penelitian dan pengabdian LPPM.',
};

export default function AdminSuratTugasPage() {
  return <AdminSuratTugasView />;
}
