// POST /api/admin/berita/[id]/tarik — cabut berita dari tayangan publik
// Berlaku untuk TERBIT maupun REVIEW; keduanya kembali menjadi DRAFT.
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const TAMPIL = {
  id: true, judul: true, kategori: true, gambar: true, status: true,
  publishedAt: true, createdAt: true,
  penulis: { select: { nidn: true, nama: true } },
};

export async function POST(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const p = await prisma.berita.findUnique({ where: { id: params.id } });
  if (!p) return apiError('Berita tidak ditemukan.', 'NOT_FOUND', 404);
  if (p.status === 'DRAFT') {
    return apiError('Berita sudah berstatus DRAFT.', 'TRANSISI_TIDAK_SAH', 409);
  }

  const r = await prisma.berita.update({
    where: { id: params.id },
    data: { status: 'DRAFT', publishedAt: null },
    select: TAMPIL,
  });
  return apiSuccess({ berita: r, message: 'Berita ditarik dan tidak lagi tayang.' });
}
