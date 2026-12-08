// POST /api/auth/login — login dengan NIDN + password
import { prisma } from '@/lib/prisma';
import { verifyPassword, signToken, setAuthCookie } from '@/lib/auth';
import { apiSuccess, apiError } from '@/lib/api';

import { loginBodySchema } from '@/lib/schemas';
export async function POST(req) {
  const parsed = loginBodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return apiError('Format permintaan tidak valid', 'VALIDATION', 422,
      parsed.error.flatten().fieldErrors);
  }
  const { nidn, password } = parsed.data;

  const user = await prisma.users.findUnique({
    where: { nidn },
    include: { roles: { select: { role: true } }, programStudi: { select: { kode: true, nama: true } } },
  });

  // Pesan dibuat sama untuk "NIDN tidak ada" dan "password salah"
  // agar akun tidak bisa ditebak keberadaannya.
  const GENERIC = 'NIDN atau password salah';

  // verifyPassword tetap dijalankan walau user tidak ada (pakai hash dummy)
  // supaya waktu respons identik -> mencegah user-enumeration via timing.
  const passOk = await verifyPassword(password, user?.passwordHash);
  if (!user || !passOk) return apiError(GENERIC, 'UNAUTHORIZED', 401);

  if (user.status !== 'AKTIF') {
    return apiError('Akun dinonaktifkan. Hubungi administrator.', 'ACCOUNT_DISABLED', 403);
  }

  const roles = user.roles.map((r) => r.role);
  const token = await signToken({ sub: user.id, nidn: user.nidn, nama: user.nama, roles });
  setAuthCookie(token);

  return apiSuccess({
    message: 'Login berhasil',
    user: {
      id: user.id,
      nidn: user.nidn,
      nama: user.nama,
      roles,
      programStudi: user.programStudi ?? null,
    },
  });
}
