// POST /api/admin/kuisioner/[id]/selesaikan — tutup penerimaan jawaban
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const TAMPIL = {
  id: true, judul: true, deskripsi: true, pertanyaan: true,
  status: true, createdAt: true, updatedAt: true,
  pembuat: { select: { nidn: true, nama: true } },
  _count: { select: { jawaban: true } },
};

export async function POST(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const k = await prisma.kuisioner.findUnique({
    where: { id: params.id }, select: TAMPIL,
  });
  if (!k) return apiError('Kuisioner tidak ditemukan.', 'NOT_FOUND', 404);
  if (k.status !== 'AKTIF') {
    return apiError(`Kuisioner berstatus ${k.status}. Penutupan hanya berlaku dari AKTIF.`, 'TRANSISI_TIDAK_SAH', 409);
  }

  const r = await prisma.kuisioner.update({
    where: { id: params.id }, data: { status: 'SELESAI' }, select: TAMPIL,
  });
  return apiSuccess({ kuisioner: r, message: 'Kuisioner ditutup; jawaban tak lagi diterima.' });
}
