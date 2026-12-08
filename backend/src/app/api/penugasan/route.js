// GET /api/penugasan — semua penugasan reviewer per proposal (khusus ADMIN).
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Daftar penugasan khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  const daftar = await prisma.reviews.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      proposalId: true,
      urutanReviewer: true,
      skor: true,
      rekomendasi: true,
      createdAt: true,
      reviewer: { select: { id: true, nidn: true, nama: true } },
      proposal: {
        select: {
          id: true, judul: true, jenis: true, status: true, anggaran: true,
          dosen: { select: { nidn: true, nama: true } },
          programStudi: { select: { nama: true } },
        },
      },
    },
  });

  return apiSuccess({ penugasan: daftar, total: daftar.length });
}
