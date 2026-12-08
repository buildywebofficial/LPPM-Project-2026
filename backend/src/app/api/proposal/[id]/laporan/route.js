// PUT /api/proposal/[id]/laporan — simpan link laporan kemajuan/akhir.
// Kolom di Proposals: linkLaporanKemajuan, linkLaporanAkhir (Google Drive).
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const TUNTAS = ['LOLOS', 'SELESAI'];

export async function PUT(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const body = await req.json().catch(() => null);
  const kemajuan = body?.kemajuan;
  const akhir = body?.akhir;
  if (typeof kemajuan !== 'string' && typeof akhir !== 'string') {
    return apiError('Isi salah satu link laporan.', 'VALIDATION', 422);
  }

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, dosenId: true, status: true, judul: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);
  if (p.dosenId !== c.userId && !c.hasRole('ADMIN')) {
    return apiError('Laporan hanya bisa diisi pengusul.', 'FORBIDDEN', 403);
  }
  if (!TUNTAS.includes(p.status)) {
    return apiError(
      `Laporan hanya dibuka untuk proposal berstatus ${TUNTAS.join('/')} (sekarang ${p.status}).`,
      'STATUS_TIDAK_SAHIH', 409
    );
  }

  const data = {};
  if (typeof kemajuan === 'string') data.linkLaporanKemajuan = kemajuan.trim();
  if (typeof akhir === 'string') data.linkLaporanAkhir = akhir.trim();

  const updated = await prisma.proposals.update({
    where: { id: p.id },
    data,
    select: { linkLaporanKemajuan: true, linkLaporanAkhir: true },
  });

  return apiSuccess({ proposal: { id: p.id, judul: p.judul, ...updated } });
}
