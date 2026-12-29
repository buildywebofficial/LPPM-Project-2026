// POST /api/auth/password — ubah kata sandi pengguna yang sedang login
import { prisma } from '@/lib/prisma';
import { verifyPassword, hashPassword } from '@/lib/auth';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const c = ctx(req);
  if (!c.userId) {
    return apiError('Sesi tidak valid. Silakan login ulang.', 'UNAUTHENTICATED', 401);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return apiError('Body JSON tidak valid.', 'BAD_REQUEST', 400);
  }

  const passwordLama = String(body?.passwordLama || '');
  const passwordBaru = String(body?.passwordBaru || '');

  if (!passwordLama || !passwordBaru) {
    return apiError('Kata sandi saat ini dan kata sandi baru wajib diisi.', 'VALIDATION_ERROR', 422);
  }
  if (passwordBaru.length < 8) {
    return apiError('Kata sandi baru minimal 8 karakter.', 'VALIDATION_ERROR', 422);
  }

  const user = await prisma.users.findUnique({
    where: { id: c.userId },
    select: { id: true, passwordHash: true },
  });
  if (!user) {
    return apiError('Pengguna tidak ditemukan.', 'NOT_FOUND', 404);
  }

  const cocok = await verifyPassword(passwordLama, user.passwordHash);
  if (!cocok) {
    return apiError('Kata sandi saat ini tidak sesuai.', 'INVALID_PASSWORD', 400);
  }

  const passwordHash = await hashPassword(passwordBaru);
  await prisma.users.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return apiSuccess({ message: 'Kata sandi akun berhasil diperbarui.' });
}
