// GET    /api/admin/dokumen-publik      — daftar (khusus ADMIN)
// POST   /api/admin/dokumen-publik      — tambah dokumen
// DELETE /api/admin/dokumen-publik/[id] — hapus
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { dokumenPublikSchema } from '@/lib/schemas';
export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const daftar = await prisma.dokumenPublik.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, nama: true, filePath: true, kategori: true, createdAt: true },
  });
  return apiSuccess({ dokumen: daftar, jumlah: daftar.length });
}

export async function POST(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const { ok: lolos, data: d, res } = parseBody(dokumenPublikSchema, await req.json());
  if (!lolos) return res;

  try {
    const baru = await prisma.dokumenPublik.create({
      data: { nama: d.nama, filePath: d.filePath, kategori: d.kategori ?? null },
      select: { id: true, nama: true, filePath: true, createdAt: true },
    });
    return apiSuccess({ dokumen: baru, message: 'Dokumen ditambahkan.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'DokumenPublik' });
  }
}
