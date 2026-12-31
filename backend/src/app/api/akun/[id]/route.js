// PATCH /api/akun/[id] — ubah data, role, status, atau password pengguna (khusus ADMIN).
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const ROLE_SAH = new Set([
  'DOSEN', 'KAPRODI', 'REVIEWER', 'ADMIN', 'KETUA_STIKOM', 'KETUA_LPPM', 'PRODI',
]);

async function cariProdiId(unit) {
  if (!unit) return null;
  const u = String(unit).trim();
  const prodis = await prisma.programStudi.findMany({ select: { id: true, kode: true, nama: true } });
  const cocok = prodis.find(
    (p) =>
      p.id === u ||
      p.kode.toLowerCase() === u.toLowerCase() ||
      p.nama.toLowerCase() === u.toLowerCase() ||
      u.toLowerCase().includes(p.nama.toLowerCase()) ||
      (u.toLowerCase().includes('teknik informatika') && p.kode === 'TI') ||
      (u.toLowerCase().includes('manajemen informatika') && p.kode === 'MI')
  );
  return cocok?.id ?? null;
}

export async function PATCH(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Perubahan pengguna khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return apiError('Body JSON tidak valid.', 'BAD_REQUEST', 400);
  }

  const target = await prisma.users.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!target) {
    return apiError('Pengguna tidak ditemukan.', 'NOT_FOUND', 404);
  }

  const data = {};
  if (body?.nama !== undefined) data.nama = String(body.nama).trim();
  if (body?.nidn !== undefined) data.nidn = String(body.nidn).trim();
  if (body?.email !== undefined) data.email = body.email ? String(body.email).trim() : null;
  if (body?.status === 'AKTIF' || body?.status === 'NONAKTIF') data.status = body.status;
  if (body?.unit !== undefined || body?.programStudiId !== undefined) {
    data.programStudiId = await cariProdiId(body?.programStudiId || body?.unit);
  }
  if (body?.password) {
    data.passwordHash = await bcrypt.hash(String(body.password), 10);
  }

  const rolesInput = Array.isArray(body?.roles)
    ? [...new Set(body.roles.map((r) => String(r).toUpperCase()).filter((r) => ROLE_SAH.has(r)))]
    : null;

  const u = await prisma.$transaction(async (tx) => {
    if (rolesInput && rolesInput.length > 0) {
      await tx.userRoles.deleteMany({ where: { userId: params.id } });
      await tx.userRoles.createMany({
        data: rolesInput.map((role) => ({ userId: params.id, role })),
      });
    }
    return tx.users.update({
      where: { id: params.id },
      data,
      select: {
        id: true,
        nidn: true,
        nama: true,
        email: true,
        status: true,
        updatedAt: true,
        programStudi: { select: { kode: true, nama: true } },
        roles: { select: { role: true } },
      },
    });
  });

  return apiSuccess({
    pengguna: {
      id: u.id,
      nidn: u.nidn,
      nama: u.nama,
      email: u.email || null,
      status: u.status,
      unit: u.programStudi?.nama || null,
      prodiKode: u.programStudi?.kode || null,
      roles: u.roles.map((r) => r.role),
      updatedAt: u.updatedAt,
    },
  });
}

export async function DELETE(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Penghapusan pengguna khusus role ADMIN.', 'FORBIDDEN', 403);
  }
  if (params.id === c.userId) {
    return apiError('Tidak dapat menghapus akun Anda sendiri yang sedang aktif.', 'CONFLICT', 409);
  }

  const target = await prisma.users.findUnique({ where: { id: params.id }, select: { id: true, nama: true } });
  if (!target) {
    return apiError('Pengguna tidak ditemukan.', 'NOT_FOUND', 404);
  }

  try {
    await prisma.users.delete({ where: { id: params.id } });
    return apiSuccess({ id: params.id, message: `Pengguna ${target.nama} berhasil dihapus.` });
  } catch (e) {
    if (e?.code === 'P2003') {
      return apiError(
        'Pengguna sudah memiliki riwayat proposal atau aktivitas di sistem. Ubah status ke Nonaktif sebagai gantinya.',
        'CONFLICT',
        409
      );
    }
    return apiError('Gagal menghapus pengguna.', 'INTERNAL_ERROR', 500);
  }
}
