// POST /api/admin/kuisioner/[id]/aktifkan — buka kuisioner untuk diisi publik
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const SAH = { DRAFT: ['AKTIF'], SELESAI: ['AKTIF'] };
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
  if (!SAH[k.status]?.includes('AKTIF')) {
    return apiError(`Kuisioner berstatus ${k.status} tidak dapat dibuka.`, 'TRANSISI_TIDAK_SAH', 409);
  }
  // Aktif tanpa pertanyaan tidak berguna bagi pengisi.
  if (!(Array.isArray(k.pertanyaan) && k.pertanyaan.length)) {
    return apiError('Kuisioner belum memiliki pertanyaan dan tidak dapat dibuka untuk diisi.', 'BELUM_ADA_PERTANYAAN', 409);
  }

  const r = await prisma.kuisioner.update({
    where: { id: params.id }, data: { status: 'AKTIF' }, select: TAMPIL,
  });
  return apiSuccess({ kuisioner: r, message: 'Kuisioner dibuka untuk diisi publik.' });
}
