// GET    /api/admin/galeri      — daftar galeri (semua)
// POST   /api/admin/galeri      — tambah foto
// DELETE /api/admin/galeri/[id] — hapus foto
//
// Galeri tidak memerlukan tahap tinjauan: unggahan langsung tayang,
// berbeda dengan berita yang harus melalui REVIEW lebih dulu.
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { galeriSchema } from '@/lib/schemas';
export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const daftar = await prisma.galeri.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, judul: true, deskripsi: true, fotoPath: true,
              kategori: true, createdAt: true },
  });
  return apiSuccess({ galeri: daftar, jumlah: daftar.length });
}

export async function POST(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const { ok: lolos, data: d, res } = parseBody(galeriSchema, await req.json());
  if (!lolos) return res;

  try {
    const baru = await prisma.galeri.create({
      data: { judul: d.judul, deskripsi: d.deskripsi ?? null,
              fotoPath: d.fotoPath, kategori: d.kategori ?? null },
      select: { id: true, judul: true, fotoPath: true, createdAt: true },
    });
    return apiSuccess({ galeri: baru, message: 'Foto ditambahkan ke galeri.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Galeri' });
  }
}
