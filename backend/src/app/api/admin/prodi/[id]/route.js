// /api/admin/prodi/[id] — ubah & hapus program studi
import { prisma } from '@/lib/prisma';
import { prodiService } from '@/modules/master/service';
import { apiSuccess, apiError } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { prodiUpdateSchema } from '@/lib/schemas';
export async function GET(req, { params }) {
  const p = await prodiService.byId(params.id);
  if (!p) return apiError('Program studi tidak ditemukan.', 'NOT_FOUND', 404);
  return apiSuccess({ prodi: p });
}

export async function PUT(req, { params }) {
  const v = parseBody(prodiUpdateSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;
  try {
    return apiSuccess({ prodi: await prodiService.update(params.id, v.data) });
  } catch (e) { return fromPrisma(e, { sumber: 'Program studi' }); }
}

export async function DELETE(req, { params }) {
  // Keberadaan diperiksa lebih dulu: tanpa ini, delete pada id yang tidak ada
  // melempar P2025 yang tak tertangani dan berujung 500, bukan 404.
  const ada = await prisma.programStudi.findUnique({
    where: { id: params.id }, select: { id: true },
  });
  if (!ada) {
    return apiError('Program studi tidak ditemukan.', 'NOT_FOUND', 404);
  }

  const r = await prodiService.remove(params.id);
  if (!r.ok) {
    return apiError(`Program studi masih dipakai ${r.terpakai} data dan tidak dapat dihapus.`, 'IN_USE', 409);
  }
  return apiSuccess({ message: 'Program studi dihapus.' });
}
