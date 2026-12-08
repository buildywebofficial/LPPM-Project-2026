// POST /api/admin/berita/[id]/terbit — REVIEW -> TERBIT (tayang di publik)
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
  // Lompatan DRAFT -> TERBIT ditolak: tinjauan mendahului terbit.
  if (p.status !== 'REVIEW') {
    return apiError(`Berita berstatus ${p.status}. Terbit hanya boleh dari REVIEW.`, 'TRANSISI_TIDAK_SAH', 409);
  }

  const r = await prisma.berita.update({
    where: { id: params.id },
    data: { status: 'TERBIT', publishedAt: new Date() },
    select: TAMPIL,
  });
  return apiSuccess({ berita: r, message: 'Berita terbit dan tayang di publik.' });
}
