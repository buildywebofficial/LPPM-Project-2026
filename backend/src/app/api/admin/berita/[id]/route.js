// PATCH /api/admin/berita/[id] — sunting isi berita
// Isi hanya boleh disunting selama belum tayang; berita TERBIT harus
// ditarik lebih dulu sebelum diedit, agar versi yang tayang tidak berubah
// diam-diam di bawah kaki pembaca.
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { beritaSchema } from '@/lib/schemas';
const TAMPIL = {
  id: true, judul: true, kategori: true, gambar: true, status: true,
  publishedAt: true, createdAt: true,
  penulis: { select: { nidn: true, nama: true } },
};

export async function PATCH(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const p = await prisma.berita.findUnique({ where: { id: params.id } });
  if (!p) return apiError('Berita tidak ditemukan.', 'NOT_FOUND', 404);

  if (p.status === 'TERBIT') {
    return apiError('Berita yang sudah terbit tidak dapat disunting. Tarik dulu ke DRAFT.', 'SUDAH_TAYANG', 409);
  }

  const { ok: lolos, data: d, res } = parseBody(beritaSchema.partial(), await req.json());
  if (!lolos) return res;

  try {
    const r = await prisma.berita.update({
      where: { id: params.id },
      data: {
        ...(d.judul !== undefined ? { judul: d.judul } : {}),
        ...(d.konten !== undefined ? { konten: d.konten } : {}),
        ...(d.kategori !== undefined ? { kategori: d.kategori } : {}),
        ...(d.gambar !== undefined ? { gambar: d.gambar } : {}),
      },
      select: TAMPIL,
    });
    return apiSuccess({ berita: r, message: 'Berita diperbarui.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Berita' });
  }
}
