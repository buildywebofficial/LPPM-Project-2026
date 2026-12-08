// src/lib/validate.js — pembungkus Zod agar format error seragam di semua modul.
// Dipakai tiap handler: const v = parseBody(Schema, await req.json());
//
// Status 422 (Unprocessable Content) dipakai untuk kegagalan validasi skema:
// bentuk permintaan sudah benar dan terbaca, tetapi isinya tidak memenuhi
// kontrak data. Berbeda dengan 400 yang berarti JSON-nya sendiri rusak.
import { apiError } from '@/lib/api';

export const STATUS_VALIDASI = 422;

export function parseBody(schema, data) {
  const r = schema.safeParse(data ?? {});
  if (!r.success) {
    return {
      ok: false,
      res: apiError('Format permintaan tidak valid', 'VALIDATION', STATUS_VALIDASI,
        r.error.flatten().fieldErrors),
    };
  }
  return { ok: true, data: r.data };
}

// Ubah error Prisma ke respons yang aman (tanpa membocorkan detail internal).
export function fromPrisma(e, { sumber = 'Data' } = {}) {
  if (e?.code === 'P2002') {
    const f = e.meta?.target?.join(', ') || 'kunci unik';
    return apiError(`${sumber} bentrok — nilai pada (${f}) sudah terpakai.`, 'CONFLICT', 409);
  }
  if (e?.code === 'P2025') {
    return apiError(`${sumber} tidak ditemukan.`, 'NOT_FOUND', 404);
  }
  if (e?.code === 'P2003') {
    return apiError(`${sumber} masih dipakai data lain dan tidak boleh dihapus.`, 'IN_USE', 409);
  }
  return apiError('Kesalahan pada server.', 'INTERNAL', 500);
}
