// GET    /api/admin/kuisioner          — daftar semua kuisioner (ADMIN)
// POST   /api/admin/kuisioner          — buat kuisioner baru (DRAFT)
// PATCH  /api/admin/kuisioner/[id]     — ubah judul/deskripsi/pertanyaan
// POST   /api/admin/kuisioner/[id]/aktifkan   — DRAFT/SELESAI -> AKTIF
// POST   /api/admin/kuisioner/[id]/selesaikan — AKTIF -> SELESAI
// DELETE /api/admin/kuisioner/[id]     — hapus (bila belum ada jawaban)
//
// Daftar pertanyaan disimpan sebagai JSON array, bukan tabel relasional —
// bentuk pertanyaan bisa berubah (pilihan ganda, skala Likert, isian panjang)
// sehingga kuisionerCreateSchema kolom tetap tidak akan pernah muat.
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { kuisionerCreateSchema, kuisionerTanyaSchema } from '@/lib/schemas';
const TAMPIL = {
  id: true, judul: true, deskripsi: true, pertanyaan: true,
  status: true, createdAt: true, updatedAt: true,
  pembuat: { select: { nidn: true, nama: true } },
  _count: { select: { jawaban: true } },
};

// Bentuk minimal sebuah pertanyaan. Isi bebas, tetapi kunci ini wajib ada
// supaya antarmuka tidak menebak.

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const daftar = await prisma.kuisioner.findMany({
    orderBy: { createdAt: 'desc' },
    select: TAMPIL,
  });
  const hitung = await prisma.kuisioner.groupBy({ by: ['status'], _count: { _all: true } });
  return apiSuccess({
    kuisioner: daftar,
    jumlah: daftar.length,
    perStatus: Object.fromEntries(hitung.map((h) => [h.status, h._count._all])),
  });
}

export async function POST(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const { ok: lolos, data: d, res } = parseBody(kuisionerCreateSchema, await req.json());
  if (!lolos) return res;

  const salah = cekBentuk(d.pertanyaan ?? []);
  if (salah) return apiError(salah, 'PERTANYAAN_TIDAK_SAH', 422);

  try {
    const baru = await prisma.kuisioner.create({
      data: {
        judul: d.judul, deskripsi: d.deskripsi ?? null,
        pertanyaan: d.pertanyaan ?? [], status: 'DRAFT', dibuatOleh: c.userId,
      },
      select: TAMPIL,
    });
    return apiSuccess({ kuisioner: baru, message: 'Kuisioner dibuat sebagai DRAFT.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Kuisioner' });
  }
}

/**
 * Pilihan wajib diisi untuk tipe pilihan_gdan, dan dilarang untuk tipe lain.
 * Tanpa ini, kuisioner pilihan ganda bisa terbit tanpa satu pun pilihan —
 * pengisi tidak akan bisa menjawab.
 */
function cekBentuk(daftar) {
  for (const t of daftar) {
    if (t.tipe === 'pilihan_ganda') {
      if (!t.pilihan?.length) {
        return `Pertanyaan "${t.pertanyaan}" bertipe pilihan_ganda tetapi tidak memiliki pilihan.`;
      }
    } else if (t.pilihan?.length) {
      return `Pertanyaan "${t.pertanyaan}" bertipe ${t.tipe} tidak seharusnya memiliki pilihan.`;
    }
  }
  return null;
}
