// GET /api/auth/me — tampilkan sesi berjalan
export const dynamic = 'force-dynamic';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError } from '@/lib/api';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.sub) return apiError('Belum login', 'UNAUTHENTICATED', 401);

    const user = await prisma.users.findUnique({
      where: { id: String(session.sub) },
      select: {
        id: true, nidn: true, nama: true, status: true,
        programStudi: { select: { id: true, kode: true, nama: true } },
        roles: { select: { role: true } },
      },
    });
    if (!user) return apiError('Pengguna tidak ditemukan', 'UNAUTHENTICATED', 401);

    return apiSuccess({ user: { ...user, roles: user.roles.map((r) => r.role) } });
  } catch (e) {
    console.error('[GET /api/auth/me]', e);
    return apiError('Gagal memuat profil sesi', 'INTERNAL_ERROR', 500);
  }
}
