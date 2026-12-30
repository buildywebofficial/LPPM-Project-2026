// GET    /api/admin/berita           — daftar berita (filter status)
// POST   /api/admin/berita           — tulis berita (DRAFT)
// PATCH  /api/admin/berita/[id]      — ubah isi
// POST   /api/admin/berita/[id]/ajukan   — DRAFT -> REVIEW
// POST   /api/admin/berita/[id]/terbit   — REVIEW -> TERBIT
// POST   /api/admin/berita/[id]/tarik    — TERBIT -> DRAFT
//
// Alur berjenjang: penulis tidak bisa menerbitkan tulisannya sendiri.
// DRAFT hanya terlihat oleh sesama ADMIN; publik hanya melihat TERBIT.
import { prisma } from '@/lib/prisma';
import { buatSlugBeritaUnik } from '@/lib/slug';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { beritaSchema } from '@/lib/schemas';
// Keadaan yang boleh dilalui, agar tidak ada lompatan liar.
const SAH = {
  DRAFT: ['REVIEW'],
  REVIEW: ['TERBIT', 'DRAFT'],
  TERBIT: ['DRAFT'],
};

const TAMPIL = {
  id: true, slug: true, judul: true, konten: true, kategori: true, gambar: true, status: true,
  publishedAt: true, createdAt: true,
  penulis: { select: { nidn: true, nama: true } },
};

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const q = new URL(req.url).searchParams;
  const status = q.get('status');
  const daftar = await prisma.berita.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: 'desc' },
    select: TAMPIL,
  });
  const hitung = await prisma.berita.groupBy({ by: ['status'], _count: { _all: true } });
  return apiSuccess({
    berita: daftar,
    jumlah: daftar.length,
    perStatus: Object.fromEntries(hitung.map((h) => [h.status, h._count._all])),
  });
}

export async function POST(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  const { ok: lolos, data: d, res } = parseBody(beritaSchema, await req.json());
  if (!lolos) return res;

  try {
    const slug = await buatSlugBeritaUnik(d.judul);
    const baru = await prisma.berita.create({
      data: {
        judul: d.judul, slug, konten: d.konten, kategori: d.kategori ?? null,
        gambar: d.gambar ?? null, status: 'DRAFT', penulisId: c.userId,
      },
      select: TAMPIL,
    });
    return apiSuccess({ berita: baru, message: 'Berita disimpan sebagai DRAFT.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Berita' });
  }
}

/** Geser status dengan pemeriksaan transisi. */
async function geser(params, c, ke, pesan) {
  const p = await prisma.berita.findUnique({ where: { id: params.id } });
  if (!p) return apiError('Berita tidak ditemukan.', 'NOT_FOUND', 404);

  // TERBIT = tayang di publik; hanya ADMIN yang boleh menggeser ke situ.
  if (!SAH[p.status]?.includes(ke)) {
    return apiError(`Berita berstatus ${p.status} tidak dapat diubah langsung menjadi ${ke}.`, 'TRANSISI_TIDAK_SAH', 409);
  }

  const r = await prisma.berita.update({
    where: { id: params.id },
    data: {
      status: ke,
      ...(ke === 'TERBIT' ? { publishedAt: new Date() } : {}),
      ...(ke === 'DRAFT' ? { publishedAt: null } : {}),
    },
    select: TAMPIL,
  });
  return apiSuccess({ berita: r, message: pesan });
}
