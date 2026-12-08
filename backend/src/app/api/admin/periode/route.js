// /api/admin/periode — daftar & pembuatan periode akademik
// Aturan bisnis: tepat SATU periode aktif pada satu waktu.
import { prisma } from '@/lib/prisma';
import { periodeService } from '@/modules/master/service';
import { apiSuccess } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { periodeCreateSchema } from '@/lib/schemas';
export async function GET() {
  return apiSuccess({ periode: await periodeService.list() });
}

export async function POST(req) {
  const v = parseBody(periodeCreateSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;
  try {
    return apiSuccess({ periode: await periodeService.create(v.data) }, undefined, 201);
  } catch (e) { return fromPrisma(e, { sumber: 'Periode' }); }
}
