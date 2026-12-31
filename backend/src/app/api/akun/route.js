// GET  /api/akun — daftar pengguna + role (khusus ADMIN).
// POST /api/akun — tambah pengguna baru + multi-role (khusus ADMIN).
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
      email: true,
      foto: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      programStudi: { select: { kode: true, nama: true } },
      roles: { select: { role: true } },
    },
  });

  return apiSuccess({
    pengguna: daftar.map((u) => ({
      id: u.id,
      nidn: u.nidn,
      nama: u.nama,
      email: u.email || null,
      foto: u.foto || null,
      status: u.status,
      unit: u.programStudi?.nama || null,
      prodiKode: u.programStudi?.kode || null,
      roles: u.roles.map((r) => r.role),
      updatedAt: u.updatedAt,
    })),
    total: daftar.length,
  });
}

export async function POST(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Penambahan pengguna khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return apiError('Body JSON tidak valid.', 'BAD_REQUEST', 400);
  }

  const nidn = String(body?.nidn || '').trim();
  const nama = String(body?.nama || '').trim();
  const email = body?.email ? String(body.email).trim() : null;
  const rawRoles = Array.isArray(body?.roles) ? body.roles : ['DOSEN'];
  const roles = [...new Set(rawRoles.map((r) => String(r).toUpperCase()).filter((r) => ROLE_SAH.has(r)))];
  const password = String(body?.password || 'LppmDemo123!').trim();
  const status = body?.status === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF';

  if (!nidn || !nama) {
    return apiError('NIDN dan nama lengkap wajib diisi.', 'VALIDATION_ERROR', 422);
  }
  if (roles.length === 0) {
    return apiError('Minimal satu role yang valid harus dipilih.', 'VALIDATION_ERROR', 422);
  }

  const ada = await prisma.users.findUnique({ where: { nidn }, select: { id: true } });
  if (ada) {
    return apiError(`NIDN ${nidn} sudah terdaftar di sistem.`, 'DUPLICATE_NIDN', 409);
  }

  const programStudiId = await cariProdiId(body?.programStudiId || body?.unit);
  const passwordHash = await bcrypt.hash(password, 10);

  const u = await prisma.users.create({
    data: {
      nidn,
      nama,
      email,
      passwordHash,
      programStudiId,
      status,
      roles: { create: roles.map((role) => ({ role })) },
    },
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

  return apiSuccess(
    {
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
    },
    undefined,
    201
  );
}
