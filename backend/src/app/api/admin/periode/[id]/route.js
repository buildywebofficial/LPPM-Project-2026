// /api/admin/periode/[id] — ubah (termasuk aktivasi), hapus
import { prisma } from '@/lib/prisma';
import { periodeService } from '@/modules/master/service';
import { apiSuccess, apiError } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { periodeUpdateSchema } from '@/lib/schemas';
export async function GET(req, { params }) {
  const p = await periodeService.byId(params.id);
  if (!p) return apiError('Periode tidak ditemukan.', 'NOT_FOUND', 404);
  return apiSuccess({ periode: p });
}

export async function PUT(req, { params }) {
  const v = parseBody(periodeUpdateSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;
  const lama = await periodeService.byId(params.id);
  if (!lama) return apiError('Periode tidak ditemukan.', 'NOT_FOUND', 404);

  const gabung = { ...lama, ...v.data };
  if (gabung.tahunSelesai < gabung.tahunMulai) {
    return apiError('tahunSelesai harus >= tahunMulai', 'VALIDATION', 422, {
      tahunSelesai: ['harus >= tahunMulai'],
    });
  }
  try {
    return apiSuccess({ periode: await periodeService.update(params.id, v.data) });
  } catch (e) { return fromPrisma(e, { sumber: 'Periode' }); }
}

export async function DELETE(req, { params }) {
  // Sama seperti prodi: cek keberadaan dulu agar id tak dikenal -> 404, bukan 500.
  const ada = await prisma.periodeAkademik.findUnique({
    where: { id: params.id }, select: { id: true },
  });
  if (!ada) {
    return apiError('Periode akademik tidak ditemukan.', 'NOT_FOUND', 404);
  }

  const r = await periodeService.remove(params.id);
  if (!r.ok) {
    return apiError(`Periode masih dipakai ${r.terpakai} proposal dan tidak dapat dihapus.`, 'IN_USE', 409);
  }
  return apiSuccess({ message: 'Periode dihapus.' });
}
