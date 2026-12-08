// PATCH  /api/admin/kuisioner/[id]        — ubah judul/deskripsi/pertanyaan
// POST   /api/admin/kuisioner/[id]/aktifkan   — buka untuk diisi
// POST   /api/admin/kuisioner/[id]/selesaikan — tutup penerimaan jawaban
// DELETE /api/admin/kuisioner/[id]        — hapus (bila belum ada jawaban)
// GET    /api/admin/kuisioner/[id]/hasil  — ringkasan jawaban
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { kuisionerTanyaSchema, kuisionerUpdateSchema } from '@/lib/schemas';
const TAMPIL = {
  id: true, judul: true, deskripsi: true, pertanyaan: true,
  status: true, createdAt: true, updatedAt: true,
  pembuat: { select: { nidn: true, nama: true } },
  _count: { select: { jawaban: true } },
};

/** Ambil satu kuisioner lengkap dengan jumlah jawabannya. */
async function ambil(params) {
  return prisma.kuisioner.findUnique({
    where: { id: params.id }, select: TAMPIL,
  });
}

export async function PATCH(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const k = await prisma.kuisioner.findUnique({
    where: { id: params.id }, select: TAMPIL,
  });
  if (!k) return apiError('Kuisioner tidak ditemukan.', 'NOT_FOUND', 404);

  // Pertanyaan tidak boleh disunting bila sudah ada jawaban masuk —
  // jawaban lama akan kehilangan artinya.
  if (k._count.jawaban > 0) {
    return apiError(`Kuisioner sudah diisi ${k._count.jawaban} orang dan tidak dapat disunting.`, 'SUDAH_ADA_JAWABAN', 409);
  }

  const { ok: lolos, data: d, res } = parseBody(kuisionerUpdateSchema, await req.json());
  if (!lolos) return res;

  try {
    const r = await prisma.kuisioner.update({
      where: { id: params.id },
      data: {
        ...(d.judul !== undefined ? { judul: d.judul } : {}),
        ...(d.deskripsi !== undefined ? { deskripsi: d.deskripsi } : {}),
        ...(d.pertanyaan !== undefined ? { pertanyaan: d.pertanyaan } : {}),
      },
      select: TAMPIL,
    });
    return apiSuccess({ kuisioner: r, message: 'Kuisioner diperbarui.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Kuisioner' });
  }
}

export async function DELETE(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const k = await ambil(params);
  if (!k) return apiError('Kuisioner tidak ditemukan.', 'NOT_FOUND', 404);
  // Jawaban adalah data pengumpulan; menghapus kuisioner berarti membuangnya.
  if (k._count.jawaban > 0) {
    return apiError(`Kuisioner sudah diisi ${k._count.jawaban} orang dan tidak dapat dihapus.`, 'SUDAH_ADA_JAWABAN', 409);
  }

  try {
    await prisma.kuisioner.delete({ where: { id: params.id } });
    return apiSuccess({ terhapus: true, message: 'Kuisioner dihapus.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Kuisioner' });
  }
}
