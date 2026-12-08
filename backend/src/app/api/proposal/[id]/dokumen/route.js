// POST /api/proposal/[id]/dokumen — terbitkan SK atau ST (penomoran otomatis)
// GET  /api/proposal/[id]/dokumen — baca status dokumen proposal
import { prisma } from '@/lib/prisma';
import { terbitkanDokumen, STATUS_BOLEH_TERMINBIT } from '@/modules/dokumen/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { beritahu, ketuaProposal, PESAN } from '@/modules/notifikasi/service';
import { catat, AKSI } from '@/modules/audit/service';
import { parseBody, fromPrisma } from '@/lib/validate';

import { dokumenTerbitSchema } from '@/lib/schemas';
export async function POST(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Penerbitan dokumen khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  const v = parseBody(dokumenTerbitSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: {
      id: true, judul: true, status: true, jenis: true, sumberDana: true,
    },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  if (!STATUS_BOLEH_TERMINBIT.includes(p.status)) {
    return apiError(`Proposal berstatus ${p.status}. Dokumen hanya diterbitkan setelah lolos penilaian reviewer (status ${STATUS_BOLEH_TERMINBIT.join(' atau ')}).`, 'STATUS_BELUM_SIAP', 409);
  }
  // Sumber dana wajib terisi — nomor SK/ST tidak boleh terbit tanpa sumber anggaran.
  if (!p.sumberDana) {
    return apiError('Isi sumber dana terlebih dahulu sebelum menerbitkan dokumen.', 'SUMBER_DANA_KOSONG', 409);
  }

  try {
    const hasil = await terbitkanDokumen({
      proposal: p,
      jenis: v.data.jenis,
      userId: c.userId,
      tahun: v.data.tahun ?? new Date().getFullYear(),
    });
    if (hasil.gagal) return apiError(hasil.pesan, hasil.code, None);

    // Efek samping: kabari ketua + audit penerbitan.
    const nomor = hasil.nomorSk || hasil.nomorSt;
    const ketua = await ketuaProposal(p.id);
    await beritahu(ketua, PESAN.dokumenTerbit(p.judul, nomor));
    await catat({
      proposalId: p.id, userId: c.userId,
      aksi: v.data.jenis === 'SK' ? AKSI.TERBIT_SK : AKSI.TERBIT_ST,
      keterangan: `${v.data.jenis === 'SK' ? 'SK' : 'ST'} terbit dengan nomor ${nomor}.`,
    });

    return apiSuccess({
      dokumen: hasil.dokumen,
      ...(hasil.nomorSk ? { nomorSk: hasil.nomorSk } : {}),
      ...(hasil.nomorSt ? { nomorSt: hasil.nomorSt } : {}),
      message: `${v.data.jenis === 'SK' ? 'Surat Keputusan' : 'Surat Tugas'} terbit dengan nomor ${hasil.nomorSk || hasil.nomorSt}.`,
      unduh: v.data.jenis === 'SK' ? `/api/proposal/${p.id}/dokumen/sk.pdf`
                                   : `/api/proposal/${p.id}/dokumen/st.pdf`,
    }, undefined, 201);
  } catch (e) {
    // P2002 = dua permintaan serentak berebut nomor yang sama.
    // Unique index menahan keduanya; salah satu diulang akan mendapat nomor berikutnya.
    if (e?.code === 'P2002') {
      return apiError('Nomor yang sama baru saja dipakai permintaan lain. Coba terbitkan ulang — sistem akan memilih nomor berikutnya.', 'NOMOR_BENTROK', 409);
    }
    return fromPrisma(e, { sumber: 'Dokumen' });
  }
}

export async function GET(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, judul: true, status: true, sumberDana: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  const d = await prisma.documents.findUnique({
    where: { proposalId: params.id },
    select: {
      id: true, nomorSk: true, nomorSt: true, tanggalTerbit: true,
      pembuat: { select: { nidn: true, nama: true } },
    },
  });

  return apiSuccess({
    proposal: { id: p.id, judul: p.judul, status: p.status, sumberDana: p.sumberDana },
    dokumen: d ?? null,
    dapatTerbit: STATUS_BOLEH_TERMINBIT.includes(p.status),
    unduh: d ? {
      sk: d.nomorSk ? `/api/proposal/${p.id}/dokumen/sk.pdf` : null,
      st: d.nomorSt ? `/api/proposal/${p.id}/dokumen/st.pdf` : null,
    } : null,
  });
}
