// GET /api/admin/rekap/rincian — drill-down: dari angka rekap ke daftar nyata.
//   ?dimensi=status&nilai=Lolos
//   ?dimensi=reviewer&nilai=0412345682
//   ?dimensi=prodi&nilai=Teknik Informatika
//
// Kaprodi memakai rute serupa di /api/prodi/rekap/rincian dan selalu
// dibatasi prodi sendiri.
import { rincian } from '@/modules/rekap/drilldown';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Rincian rekap khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  const q = new URL(req.url).searchParams;
  const dimensi = q.get('dimensi');
  const nilai = q.get('nilai');
  if (!dimensi || !nilai) {
    return apiError('Parameter dimensi dan nilai wajib diisi.', 'PARAMETER_KURANG', 400);
  }

  const r = await rincian({
    periodeId: q.get('periodeId') || undefined,
    dimensi, nilai,
  });
  return apiSuccess(r);
}
