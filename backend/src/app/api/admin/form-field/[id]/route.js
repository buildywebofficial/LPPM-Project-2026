// /api/admin/form-field/[id] — ubah & hapus konfigurasi field
import { prisma } from '@/lib/prisma';
import { formFieldService } from '@/modules/master/service';
import { apiSuccess, apiError } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { formFieldUpdateSchema } from '@/lib/schemas';
// Nilai enum HARUS sama dengan `enum JenisProposal` di prisma/schema.prisma.
// Sumber kebenaran adalah skema, bukan daftar ini — bila skema bertambah,
// perbarui keduanya. Sebelumnya daftar ini memuat PENGABDIAN_MASYARAKAT dan PKM
// yang tidak ada di skema: lolos Zod lalu jatuh ke error 500 dari Prisma.

export async function GET(req, { params }) {
  const f = await formFieldService.byId(params.id);
  if (!f) return apiError('Field tidak ditemukan.', 'NOT_FOUND', 404);
  return apiSuccess({ field: f });
}

export async function PUT(req, { params }) {
  const v = parseBody(formFieldUpdateSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;

  const lama = await formFieldService.byId(params.id);
  if (!lama) return apiError('Field tidak ditemukan.', 'NOT_FOUND', 404);

  if (v.data.tipeInput === 'select' && (!v.data.opsi || !v.data.opsi.length)) {
    return apiError('Tipe select wajib memiliki opsi.', 'VALIDATION', 422, {
      opsi: ['wajib diisi'],
    });
  }
  if (v.data.label && v.data.label !== lama.label) {
    const dup = await formFieldService.cekDuplikat(lama.jenisProposal, v.data.label, params.id);
    if (dup) {
      return apiError(`Label "${v.data.label}" sudah dipakai di ${lama.jenisProposal}.`, 'CONFLICT', 409);
    }
  }
  try {
    return apiSuccess({ field: await formFieldService.update(params.id, v.data) });
  } catch (e) { return fromPrisma(e, { sumber: 'Field' }); }
}

export async function DELETE(req, { params }) {
  try {
    await formFieldService.remove(params.id);
    return apiSuccess({ message: 'Field dihapus.' });
  } catch (e) { return fromPrisma(e, { sumber: 'Field' }); }
}
