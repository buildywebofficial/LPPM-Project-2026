// /api/admin/prodi — daftar & pembuatan program studi
import { prisma } from '@/lib/prisma';
import { prodiService } from '@/modules/master/service';
import { apiSuccess, apiError } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { prodiCreateSchema } from '@/lib/schemas';
export async function GET() {
  return apiSuccess({ prodi: await prodiService.list() });
}

export async function POST(req) {
  const v = parseBody(prodiCreateSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;

  const ada = await prisma.programStudi.findUnique({ where: { kode: v.data.kode } });
  if (ada) return apiError(`Kode "${v.data.kode}" sudah dipakai.`, 'CONFLICT', 409);

  try {
    return apiSuccess({ prodi: await prodiService.create(v.data) }, undefined, 201);
  } catch (e) {
    return fromPrisma(e, { sumber: 'Program studi' });
  }
}
