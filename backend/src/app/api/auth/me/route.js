// GET  /api/auth/me  — tampilkan sesi berjalan
// POST /api/auth/me  — alias logout (DELETE disediakan juga di route logout)
import { getSession, clearAuthCookie } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError } from '@/lib/api';

export async function GET() {
  const session = await getSession();
  if (!session) return apiError('Belum login', 'UNAUTHENTICATED', 401);

  const user = await prisma.users.findUnique({
    where: { id: session.sub },
    select: {
      id: true, nidn: true, nama: true, status: true,
      programStudi: { select: { id: true, kode: true, nama: true } },
      roles: { select: { role: true } },
    },
  });
  if (!user) return apiError('Pengguna tidak ditemukan', 'UNAUTHENTICATED', 401);

  return apiSuccess({ user: { ...user, roles: user.roles.map((r) => r.role) } });
}
