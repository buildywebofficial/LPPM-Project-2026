// PATCH  /api/luaran/[id] — perbaiki / perbarui luaran (pengusul) atau validasi status (ADMIN)
// DELETE /api/luaran/[id] — hapus luaran (pengusul atau ADMIN)
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const STATUS_SAH = new Set(['menunggu', 'valid', 'revision']);

export async function PATCH(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const existing = await prisma.luaran.findUnique({
    where: { id: params.id },
    include: {
      proposal: { select: { id: true, dosenId: true, judul: true, jenis: true, status: true } },
    },
  });
  if (!existing) return apiError('Luaran tidak ditemukan.', 'NOT_FOUND', 404);

  const isAdmin = c.hasRole('ADMIN');
  const isOwner = existing.proposal?.dosenId === c.userId;
  if (!isOwner && !isAdmin) {
    return apiError('Tidak memiliki izin mengubah luaran ini.', 'FORBIDDEN', 403);
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return apiError('Payload tidak valid.', 'VALIDATION', 422);
  }

  const prevFt =
    existing.fieldTambahan && typeof existing.fieldTambahan === 'object' && !Array.isArray(existing.fieldTambahan)
      ? existing.fieldTambahan
      : {};

  const nextFt = { ...prevFt };
  const ftKeys = [
    'judul',
    'kategori',
    'kategoriLabel',
    'penerbit',
    'buktiUrl',
    'penulis',
    'peran',
    'akreditasiSinta',
    'jenisHki',
    'noPencatatan',
    'namaKonferensi',
    'isbnProsiding',
    'penerbitBuku',
    'isbnBuku',
  ];
  for (const key of ftKeys) {
    if (body[key] !== undefined) {
      nextFt[key] = body[key] === '' ? null : body[key];
    }
  }

  if (isAdmin && body.status && STATUS_SAH.has(String(body.status))) {
    nextFt.status = String(body.status);
    if (body.catatanRevisi !== undefined) {
      nextFt.catatanRevisi = body.catatanRevisi ? String(body.catatanRevisi).trim() : null;
    }
  } else if (isOwner && prevFt.status === 'revision') {
    // Saat pengusul memperbaiki luaran yang perlu revisi, status kembali menunggu validasi.
    nextFt.status = 'menunggu';
    nextFt.catatanRevisi = null;
  }

  const updateData = { fieldTambahan: nextFt };
  if (body.namaJurnal !== undefined) {
    updateData.namaJurnal = body.namaJurnal ? String(body.namaJurnal).trim() : null;
  }
  if (body.tahun !== undefined) {
    const t = Number(body.tahun);
    updateData.tahun = Number.isFinite(t) && t > 0 ? t : null;
  }

  const luaran = await prisma.luaran.update({
    where: { id: params.id },
    data: updateData,
    include: {
      proposal: {
        select: {
          id: true,
          judul: true,
          jenis: true,
          status: true,
          dosenId: true,
          dosen: { select: { nidn: true, nama: true } },
        },
      },
    },
  });

  return apiSuccess({ luaran, message: 'Luaran berhasil diperbarui.' });
}

export async function DELETE(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const existing = await prisma.luaran.findUnique({
    where: { id: params.id },
    include: { proposal: { select: { dosenId: true } } },
  });
  if (!existing) return apiError('Luaran tidak ditemukan.', 'NOT_FOUND', 404);

  if (existing.proposal?.dosenId !== c.userId && !c.hasRole('ADMIN')) {
    return apiError('Tidak memiliki izin menghapus luaran ini.', 'FORBIDDEN', 403);
  }

  await prisma.luaran.delete({ where: { id: params.id } });
  return apiSuccess({ id: params.id, message: 'Luaran dihapus.' });
}
