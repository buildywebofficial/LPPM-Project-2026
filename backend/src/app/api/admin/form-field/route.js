// /api/admin/form-field — konfigurasi field dinamis form proposal
// Aturan bisnis: kunci unik (jenisProposal, label) mencegah field ganda.
import { prisma } from '@/lib/prisma';
import { formFieldService } from '@/modules/master/service';
import { apiSuccess, apiError } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { JENIS, formFieldCreateSchema } from '@/lib/schemas';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const jenis = searchParams.get('jenis');
  if (jenis && !JENIS.includes(jenis)) {
    return apiError(`jenis tidak dikenal. Pilihan: ${JENIS.join(', ')}`, 'VALIDATION', 422);
  }
  return apiSuccess({ fields: await formFieldService.list(jenis || null) });
}

export async function POST(req) {
  const v = parseBody(formFieldCreateSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;

  const dup = await formFieldService.cekDuplikat(v.data.jenisProposal, v.data.label);
  if (dup) {
    return apiError(`Field "${v.data.label}" sudah ada pada ${v.data.jenisProposal}.`, 'CONFLICT', 409);
  }
  try {
    return apiSuccess({ field: await formFieldService.create(v.data) }, undefined, 201);
  } catch (e) { return fromPrisma(e, { sumber: 'Field' }); }
}
