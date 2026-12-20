// GET /api/admin/rekap           — rekap eksekutif (khusus ADMIN)
// GET /api/prodi/rekap           — rekap untuk prodi sendiri (khusus KAPRODI)
//
// Keduanya memakai agregat yang sama; perbedaannya hanya pada pembatasan.
// Kaprodi tidak pernah bisa melihat angka prodi lain — `programStudiId`
// diturunkan dari akunnya sendiri, bukan dari parameter klien.
import { rekap } from '@/modules/rekap/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const P = (req) => new URL(req.url).searchParams;

async function jawab(req, programStudiId) {
  const q = P(req);
  const r = await rekap({
    periodeId: q.get('periodeId') || undefined,
    tahunAkademik: q.get('tahunAkademik') || undefined,
    programStudiId,
  });
  if (!r) return apiError('Periode akademik tidak ditemukan. Pilih dari daftar /api/rekap/periode.', 'PERIODE_TIDAK_DITEMUKAN', 404);
  return apiSuccess({ ...r, cakupan: programStudiId ? 'PRODI' : 'SEMUA_PRODI' });
}

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN') && !c.hasRole('KETUA_LPPM') && !c.hasRole('KETUA_STIKOM')) {
    return apiError('Rekap eksekutif khusus role ADMIN / KETUA.', 'FORBIDDEN', 403);
  }
  return jawab(req, null);
}
