// GET    /api/public/statistik — agregat usulan untuk beranda publik (tanpa login)
// Hanya angka agregat (total & per jenis), tanpa data proposer/detail.
import { prisma } from '@/lib/prisma';
import { apiSuccess } from '@/lib/api';

export async function GET() {
  const [total, penelitian, pengabdian, kkn] = await Promise.all([
    prisma.proposals.count(),
    prisma.proposals.count({ where: { jenis: 'PENELITIAN' } }),
    prisma.proposals.count({ where: { jenis: 'PENGABDIAN' } }),
    prisma.proposals.count({ where: { jenis: 'KKN' } }),
  ]);

  const pct = (n) => (total > 0 ? Math.round((n / total) * 1000) / 10 : 0);

  return apiSuccess({
    totalUsulan: total,
    tahunAnggaran: new Date().getFullYear(),
    rincian: [
      { label: 'Penelitian', jumlah: penelitian, persen: pct(penelitian) },
      { label: 'Pengabdian Masyarakat', jumlah: pengabdian, persen: pct(pengabdian) },
      { label: 'Kuliah Kerja Nyata (KKN)', jumlah: kkn, persen: pct(kkn) },
    ],
  });
}
