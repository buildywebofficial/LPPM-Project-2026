// GET /api/luaran — daftar luaran. DOSEN hanya miliknya sendiri; ADMIN semua.
// POST /api/luaran — pengusul menambah luaran untuk proposal miliknya.
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const KATEGORI_DARI_TIPE = {
  jurnal: 'jurnal',
  paten: 'paten',
  hkI: 'hki',
  hki: 'hki',
};

export async function GET(req) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const daftar = await prisma.luaran.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      proposal: {
        select: {
          id: true, judul: true, jenis: true, status: true, dosenId: true,
          dosen: { select: { nidn: true, nama: true } },
        },
      },
    },
  });

  const milikSaya = daftar.filter(
    (l) => c.hasRole('ADMIN') || l.proposal.dosenId === c.userId
  );

  return apiSuccess({ luaran: milikSaya, total: milikSaya.length });
}

export async function POST(req) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);
  if (!c.hasRole('DOSEN') && !c.hasRole('ADMIN')) {
    return apiError('Luaran hanya bisa ditambah oleh pengusul (DOSEN) atau ADMIN.', 'FORBIDDEN', 403);
  }

  const body = await req.json().catch(() => null);
  const proposalId = String(body?.proposalId || '').trim();
  const judul = String(body?.judul || '').trim();
  const namaJurnal = body?.namaJurnal ? String(body.namaJurnal).trim() : null;
  const tahun = Number(body?.tahun) || null;
  const kategori = body?.kategori ? String(body.kategori) : 'jurnal';

  if (!proposalId || !judul) {
    return apiError('proposalId dan judul wajib diisi.', 'VALIDATION', 422);
  }

  const p = await prisma.proposals.findUnique({
    where: { id: proposalId },
    select: { id: true, dosenId: true, judul: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);
  if (p.dosenId !== c.userId && !c.hasRole('ADMIN')) {
    return apiError('Luaran hanya bisa ditambah pengusul proposal.', 'FORBIDDEN', 403);
  }

  const extraFields = {
    judul,
    kategori,
    kategoriLabel: body?.kategoriLabel || null,
    penerbit: body?.penerbit || null,
    buktiUrl: body?.buktiUrl || null,
    penulis: body?.penulis || null,
    peran: body?.peran || null,
    akreditasiSinta: body?.akreditasiSinta || null,
    jenisHki: body?.jenisHki || null,
    noPencatatan: body?.noPencatatan || null,
    namaKonferensi: body?.namaKonferensi || null,
    isbnProsiding: body?.isbnProsiding || null,
    penerbitBuku: body?.penerbitBuku || null,
    isbnBuku: body?.isbnBuku || null,
    catatanRevisi: null,
    status: c.hasRole('ADMIN') && ['menunggu', 'valid', 'revision'].includes(body?.status)
      ? body.status
      : 'menunggu',
  };

  const luaran = await prisma.luaran.create({
    data: {
      proposalId,
      namaJurnal,
      tahun,
      fieldTambahan: extraFields,
    },
  });

  return apiSuccess({ luaran }, 201);
}
