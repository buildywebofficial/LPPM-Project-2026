// PATCH /api/admin/berita/[id] — sunting isi berita
// Isi hanya boleh disunting selama belum tayang; berita TERBIT harus
// ditarik lebih dulu sebelum diedit, agar versi yang tayang tidak berubah
// diam-diam di bawah kaki pembaca.
import { prisma } from '@/lib/prisma';
import { buatSlugBeritaUnik } from '@/lib/slug';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { beritaSchema } from '@/lib/schemas';
const TAMPIL = {
  id: true, slug: true, judul: true, konten: true, kategori: true, gambar: true, status: true,
  publishedAt: true, createdAt: true,
  penulis: { select: { nidn: true, nama: true } },
};

export async function PATCH(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const p = await prisma.berita.findUnique({ where: { id: params.id } });
  if (!p) return apiError('Berita tidak ditemukan.', 'NOT_FOUND', 404);

  const rawBody = await req.json().catch(() => null);
  const { ok: lolos, data: d, res } = parseBody(beritaSchema.partial(), rawBody);
  if (!lolos) return res;

  const statusReq = rawBody?.status;
  const statusUpdate =
    statusReq === 'TERBIT'
      ? { status: 'TERBIT', publishedAt: p.publishedAt ?? new Date() }
      : statusReq === 'DRAFT'
        ? { status: 'DRAFT' }
        : {};

  try {
    const slugBaru =
      d.judul !== undefined || !p.slug
        ? await buatSlugBeritaUnik(d.judul ?? p.judul, p.id)
        : undefined;
    const r = await prisma.berita.update({
      where: { id: params.id },
      data: {
        ...(d.judul !== undefined ? { judul: d.judul } : {}),
        ...(slugBaru !== undefined ? { slug: slugBaru } : {}),
        ...(d.konten !== undefined ? { konten: d.konten } : {}),
        ...(d.kategori !== undefined ? { kategori: d.kategori } : {}),
        ...(d.gambar !== undefined ? { gambar: d.gambar } : {}),
        ...statusUpdate,
      },
      select: TAMPIL,
    });
    return apiSuccess({ berita: r, message: 'Berita diperbarui.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Berita' });
  }
}

export async function DELETE(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const p = await prisma.berita.findUnique({ where: { id: params.id } });
  if (!p) return apiError('Berita tidak ditemukan.', 'NOT_FOUND', 404);

  try {
    await prisma.berita.delete({ where: { id: params.id } });
    return apiSuccess({ id: params.id, message: 'Berita dihapus.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Berita' });
  }
}
