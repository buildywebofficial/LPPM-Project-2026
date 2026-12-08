import { Metadata } from 'next';
import { AdminMonitoringView } from './admin-monitoring-view';

export const metadata: Metadata = {
  title: 'Monitoring Hasil Review · Admin LPPM STIKOM PGRI Banyuwangi',
  description:
    'Rekapitulasi telaah reviewer, konsensus hasil evaluasi, dan penetapan sidang pleno usulan proposal LPPM.',
};

export default function AdminMonitoringPage() {
  return <AdminMonitoringView />;
}
