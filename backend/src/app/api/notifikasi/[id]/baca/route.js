// POST /api/notifikasi/[id]/baca — tandai satu notifikasi sudah dibaca.
// Pemilik diperiksa di query, bukan hanya lewat cek status — sehingga
// notifikasi orang lain tidak bisa ditandai (dan tidak pula terbaca).
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function POST(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  // userId ikut dalam where: jika bukan milik sendiri, tidak ada baris yang cocok.
  const r = await prisma.notifications.updateMany({
    where: { id: params.id, userId: c.userId },
    data: { isRead: true },
  });

  if (r.count === 0) {
    return apiError('Notifikasi tidak ditemukan.', 'NOT_FOUND', 404);
  }

  const belumDibaca = await prisma.notifications.count({
    where: { userId: c.userId, isRead: false },
  });

  return apiSuccess({ ditandai: true, belumDibaca });
}
