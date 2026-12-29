// GET   /api/auth/me — tampilkan sesi berjalan
// PATCH /api/auth/me — perbarui email profil sendiri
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
        id: true, nidn: true, nama: true, email: true, status: true,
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

export async function PATCH(req) {
  try {
    const session = await getSession();
    if (!session?.sub) return apiError('Belum login', 'UNAUTHENTICATED', 401);

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return apiError('Body permintaan tidak valid.', 'VALIDATION', 400);
    }

    const data = {};
    if (typeof body.email === 'string') {
      const em = body.email.trim();
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
        return apiError('Format email tidak valid.', 'VALIDATION', 422);
      }
      data.email = em || null;
    }
    if (typeof body.nama === 'string' && body.nama.trim().length >= 2) {
      data.nama = body.nama.trim();
    }

    if (Object.keys(data).length === 0) {
      return apiError('Tidak ada perubahan profil yang dikirim.', 'VALIDATION', 422);
    }

    const user = await prisma.users.update({
      where: { id: String(session.sub) },
      data,
      select: {
        id: true, nidn: true, nama: true, email: true, status: true,
        programStudi: { select: { id: true, kode: true, nama: true } },
        roles: { select: { role: true } },
      },
    });

    return apiSuccess({
      user: { ...user, roles: user.roles.map((r) => r.role) },
      message: 'Profil berhasil diperbarui.',
    });
  } catch (e) {
    console.error('[PATCH /api/auth/me]', e);
    return apiError('Gagal memperbarui profil.', 'INTERNAL_ERROR', 500);
  }
}
