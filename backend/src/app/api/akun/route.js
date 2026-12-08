// GET /api/akun — daftar pengguna + role (khusus ADMIN).
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Daftar pengguna khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  const daftar = await prisma.users.findMany({
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      nidn: true,
      nama: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      programStudi: { select: { nama: true } },
      roles: { select: { role: true } },
    },
  });

  return apiSuccess({
    pengguna: daftar.map((u) => ({
      id: u.id,
      nidn: u.nidn,
      nama: u.nama,
      status: u.status,
      unit: u.programStudi?.nama || null,
      roles: u.roles.map((r) => r.role),
      updatedAt: u.updatedAt,
    })),
    total: daftar.length,
  });
}
