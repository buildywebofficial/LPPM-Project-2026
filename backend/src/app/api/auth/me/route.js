// GET   /api/auth/me — tampilkan sesi berjalan
// PATCH /api/auth/me — perbarui email, noHp, nama, dan foto profil sendiri
export const dynamic = 'force-dynamic';
import { mkdir, writeFile, unlink } from 'fs/promises';
import path from 'path';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError } from '@/lib/api';

const USER_SELECT = {
  id: true,
  nidn: true,
  nama: true,
  email: true,
  noHp: true,
  foto: true,
  status: true,
  programStudi: { select: { id: true, kode: true, nama: true } },
  roles: { select: { role: true } },
};

const DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/;
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

async function hapusAvatarLama(fotoPath) {
  if (!fotoPath || !fotoPath.startsWith('/api/auth/avatar/')) return;
  const nama = fotoPath.replace('/api/auth/avatar/', '').split('?')[0];
  if (!/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(nama)) return;
  await unlink(path.join(process.cwd(), 'storage', 'avatars', nama)).catch(() => {});
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.sub) return apiError('Belum login', 'UNAUTHENTICATED', 401);

    const user = await prisma.users.findUnique({
      where: { id: String(session.sub) },
      select: USER_SELECT,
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

    const userId = String(session.sub);
    const data = {};

    if (typeof body.email === 'string') {
      const em = body.email.trim();
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
        return apiError('Format email tidak valid.', 'VALIDATION', 422);
      }
      data.email = em || null;
    }

    if (typeof body.noHp === 'string') {
      const hp = body.noHp.trim();
      if (hp && !/^[0-9+\-\s()]{8,25}$/.test(hp)) {
        return apiError('Format nomor HP/WhatsApp tidak valid.', 'VALIDATION', 422);
      }
      data.noHp = hp || null;
    }

    if (typeof body.nama === 'string' && body.nama.trim().length >= 2) {
      const roleRows = await prisma.userRoles.findMany({
        where: { userId },
        select: { role: true },
      });
      if (roleRows.some((r) => r.role === 'ADMIN')) {
        data.nama = body.nama.trim();
      }
    }

    if (body.foto !== undefined) {
      const current = await prisma.users.findUnique({
        where: { id: userId },
        select: { foto: true },
      });

      if (body.foto === null || body.foto === '') {
        await hapusAvatarLama(current?.foto);
        data.foto = null;
      } else if (typeof body.foto === 'string' && body.foto.startsWith('data:image/')) {
        const m = DATA_URL_RE.exec(body.foto);
        if (!m) {
          return apiError('Format foto harus PNG, JPG, atau WEBP.', 'VALIDATION', 422);
        }
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        const buf = Buffer.from(m[2], 'base64');
        if (buf.length > MAX_AVATAR_BYTES) {
          return apiError('Ukuran foto maksimal 2 MB.', 'VALIDATION', 422);
        }
        const dir = path.join(process.cwd(), 'storage', 'avatars');
        await mkdir(dir, { recursive: true });
        await hapusAvatarLama(current?.foto);
        const safeUserId = userId.replace(/[^a-zA-Z0-9_-]/g, '');
        const fileName = `${safeUserId}.${ext}`;
        await writeFile(path.join(dir, fileName), buf);
        data.foto = `/api/auth/avatar/${fileName}?v=${Date.now()}`;
      } else if (typeof body.foto === 'string' && body.foto.startsWith('/api/auth/avatar/')) {
        // Tetap gunakan foto yang sudah tersimpan (tidak berubah).
      } else {
        return apiError('Format data foto tidak didukung.', 'VALIDATION', 422);
      }
    }

    if (Object.keys(data).length === 0) {
      const existing = await prisma.users.findUnique({
        where: { id: userId },
        select: USER_SELECT,
      });
      return apiSuccess({
        user: { ...existing, roles: existing.roles.map((r) => r.role) },
        message: 'Tidak ada perubahan profil.',
      });
    }

    const user = await prisma.users.update({
      where: { id: userId },
      data,
      select: USER_SELECT,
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
