// GET /api/prodi/rekap/rincian — drill-down terbatas pada prodi sendiri
// (khusus KAPRODI). Prodi diturunkan dari akun, bukan parameter klien.
import { prisma } from '@/lib/prisma';
import { rincian } from '@/modules/rekap/drilldown';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('KAPRODI')) {
    return apiError('Rincian rekap khusus role KAPRODI.', 'FORBIDDEN', 403);
  }

  const u = await prisma.users.findUnique({
    where: { id: c.userId },
    select: { programStudiId: true },
  });
  if (!u?.programStudiId) {
    return apiError('Akun ini belum terikat pada program studi.', 'PRODI_BELUM_DISET', 409);
  }

  const q = new URL(req.url).searchParams;
  const dimensi = q.get('dimensi');
  const nilai = q.get('nilai');
  if (!dimensi || !nilai) {
    return apiError('Parameter dimensi dan nilai wajib diisi.', 'PARAMETER_KURANG', 400);
  }

  // programStudiId dikunci ke prodi sendiri — nilai dari klien diabaikan.
  const r = await rincian({
    periodeId: q.get('periodeId') || undefined,
    dimensi, nilai,
    programStudiId: u.programStudiId,
  });
  return apiSuccess({ ...r, cakupan: 'PRODI' });
}
