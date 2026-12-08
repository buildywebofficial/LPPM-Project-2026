// POST /api/notifikasi/baca-semua — tandai seluruh notifikasi milik sendiri
//                                 sudah dibaca.
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function POST(req) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const r = await prisma.notifications.updateMany({
    where: { userId: c.userId, isRead: false },
    data: { isRead: true },
  });

  return apiSuccess({ jumlah: r.count, message: `${r.count} notifikasi ditandai sudah dibaca.` });
}
