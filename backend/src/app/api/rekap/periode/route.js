// GET /api/rekap/periode — daftar periode akademik untuk filter rekap.
// Dipisah sebagai endpoint sendiri supaya dropdown terisi tanpa harus
// memanggil rekap utama lebih dulu.
import { daftarPeriode } from '@/modules/rekap/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const daftar = await daftarPeriode();
  return apiSuccess({ periode: daftar, jumlah: daftar.length });
}
