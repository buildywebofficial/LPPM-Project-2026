// GET /api/proposal/[id]/catatan-review — catatan reviewer untuk pengusul.
// Blinding terjaga: nama/id reviewer TIDAK pernah ikut dikirim.
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, dosenId: true, status: true, judul: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  // Pengusul sendiri, ADMIN, atau KAPRODI studi terkait.
  const boleh = c.hasRole('ADMIN') || p.dosenId === c.userId;
  if (!boleh) return apiError('Catatan ini bukan untuk Anda.', 'FORBIDDEN', 403);

  const daftar = await prisma.reviews.findMany({
    where: { proposalId: p.id },
    orderBy: { urutanReviewer: 'asc' },
    select: {
      urutanReviewer: true,
      skor: true,
      rekomendasi: true,
      catatan: true,
      createdAt: true,
    },
  });

  return apiSuccess({
    judul: p.judul,
    status: p.status,
    catatan: daftar.map((r) => ({
      urutan: r.urutanReviewer, // "Reviewer 1" tanpa membuka identitas
      skor: r.skor,
      rekomendasi: r.rekomendasi,
      catatan: r.catatan,
      tanggal: r.createdAt,
    })),
  });
}
