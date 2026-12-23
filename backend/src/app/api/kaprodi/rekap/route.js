// GET /api/prodi/rekap — rekap untuk program studi sendiri (khusus KAPRODI)
// Prodi diturunkan dari akun, bukan dari parameter klien, sehingga seorang
// Kaprodi tidak pernah bisa meminta angka prodi lain.
import { prisma } from '@/lib/prisma';
import { rekap } from '@/modules/rekap/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('KAPRODI') && !c.hasRole('PRODI')) {
    return apiError('Rekap program studi khusus role KAPRODI / PRODI.', 'FORBIDDEN', 403);
  }

  const u = await prisma.users.findUnique({
    where: { id: c.userId },
    select: { programStudiId: true, programStudi: { select: { nama: true } } },
  });
  if (!u?.programStudiId) {
    return apiError('Akun ini belum terikat pada program studi, sehingga rekap tidak dapat dihitung.', 'PRODI_BELUM_DISET', 409);
  }

  const q = new URL(req.url).searchParams;
  const r = await rekap({
    periodeId: q.get('periodeId') || undefined,
    tahunAkademik: q.get('tahunAkademik') || undefined,
    programStudiId: u.programStudiId,
  });
  if (!r) return apiError('Periode akademik tidak ditemukan.', 'PERIODE_TIDAK_DITEMUKAN', 404);

  return apiSuccess({ ...r, cakupan: 'PRODI', programStudi: u.programStudi.nama });
}
