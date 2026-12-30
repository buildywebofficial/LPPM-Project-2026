// POST  /api/proposal/[id]/dokumen — terbitkan SK atau ST (penomoran otomatis)
// PATCH /api/proposal/[id]/dokumen — perbarui metadata ST/SPPD (waktu, tempat, transportasi, mahasiswa)
// GET   /api/proposal/[id]/dokumen — baca status dokumen proposal
import { prisma } from '@/lib/prisma';
import { terbitkanDokumen, STATUS_BOLEH_TERMINBIT } from '@/modules/dokumen/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { beritahu, ketuaProposal, PESAN } from '@/modules/notifikasi/service';
import { catat, AKSI } from '@/modules/audit/service';
import { parseBody, fromPrisma } from '@/lib/validate';
import { dokumenTerbitSchema } from '@/lib/schemas';

function ekstrakMetaSuratTugas(data) {
  const meta = {};
  if (data.waktuPelaksanaan !== undefined) meta.waktuPelaksanaan = data.waktuPelaksanaan;
  if (data.tempat !== undefined) meta.tempat = data.tempat;
  if (data.alamatTujuan !== undefined) meta.alamatTujuan = data.alamatTujuan;
  if (data.transportasi !== undefined) meta.transportasi = data.transportasi;
  if (data.keteranganLain !== undefined) meta.keteranganLain = data.keteranganLain;
  if (data.anggotaMahasiswa !== undefined) meta.anggotaMahasiswa = data.anggotaMahasiswa;
  return meta;
}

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
      id: true, judul: true, status: true, jenis: true, sumberDana: true, fieldTambahan: true,
    },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  if (!STATUS_BOLEH_TERMINBIT.includes(p.status)) {
    return apiError(
      `Proposal berstatus ${p.status}. Dokumen hanya diterbitkan setelah lolos penilaian reviewer (status ${STATUS_BOLEH_TERMINBIT.join(' atau ')}).`,
      'STATUS_BELUM_SIAP',
      409,
    );
  }
  if (!p.sumberDana) {
    return apiError('Isi sumber dana terlebih dahulu sebelum menerbitkan dokumen.', 'SUMBER_DANA_KOSONG', 409);
  }

  // Simpan metadata ST/SPPD (waktu pelaksanaan, tempat, alamat tujuan, transportasi, mahasiswa) ke fieldTambahan.suratTugas
  const metaBaru = ekstrakMetaSuratTugas(v.data);
  if (Object.keys(metaBaru).length > 0) {
    const existingField = (p.fieldTambahan && typeof p.fieldTambahan === 'object' && !Array.isArray(p.fieldTambahan))
      ? p.fieldTambahan
      : {};
    const existingSt = (existingField.suratTugas && typeof existingField.suratTugas === 'object')
      ? existingField.suratTugas
      : {};
    await prisma.proposals.update({
      where: { id: p.id },
      data: {
        fieldTambahan: {
          ...existingField,
          suratTugas: { ...existingSt, ...metaBaru },
        },
      },
    });
  }

  try {
    const hasil = await terbitkanDokumen({
      proposal: p,
      jenis: v.data.jenis,
      userId: c.userId,
      tahun: v.data.tahun,
      tanggalTerbit: v.data.tanggalTerbit,
      nomorSurat: v.data.nomorSurat,
    });
    if (hasil.gagal) return apiError(hasil.pesan, hasil.code, 409);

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
      unduh: v.data.jenis === 'SK'
        ? `/api/proposal/${p.id}/dokumen/sk.pdf`
        : `/api/proposal/${p.id}/dokumen/st.pdf`,
    }, undefined, 201);
  } catch (e) {
    if (e?.code === 'P2002') {
      return apiError('Nomor surat tersebut sudah digunakan pada proposal lain. Gunakan nomor surat yang berbeda.', 'NOMOR_BENTROK', 409);
    }
    return fromPrisma(e, { sumber: 'Dokumen' });
  }
}

export async function PATCH(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Pembaruan metadata dokumen khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return apiError('Payload tidak valid.', 'VALIDATION_ERROR', 400);
  }

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, fieldTambahan: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  const metaBaru = ekstrakMetaSuratTugas(body);
  const existingField = (p.fieldTambahan && typeof p.fieldTambahan === 'object' && !Array.isArray(p.fieldTambahan))
    ? p.fieldTambahan
    : {};
  const existingSt = (existingField.suratTugas && typeof existingField.suratTugas === 'object')
    ? existingField.suratTugas
    : {};
  const merged = { ...existingSt, ...metaBaru };

  await prisma.proposals.update({
    where: { id: p.id },
    data: {
      fieldTambahan: { ...existingField, suratTugas: merged },
    },
  });

  return apiSuccess({ suratTugas: merged, message: 'Metadata Surat Tugas / SPPD diperbarui.' });
}

export async function GET(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, judul: true, status: true, jenis: true, sumberDana: true, fieldTambahan: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  const d = await prisma.documents.findUnique({
    where: { proposalId: params.id },
    select: {
      id: true, nomorSk: true, nomorSt: true, tanggalTerbit: true,
      pembuat: { select: { nidn: true, nama: true } },
    },
  });

  const metaSt = (p.fieldTambahan && typeof p.fieldTambahan === 'object' && !Array.isArray(p.fieldTambahan))
    ? (p.fieldTambahan.suratTugas ?? null)
    : null;

  return apiSuccess({
    proposal: { id: p.id, judul: p.judul, status: p.status, jenis: p.jenis, sumberDana: p.sumberDana },
    dokumen: d ?? null,
    metaSuratTugas: metaSt,
    dapatTerbit: STATUS_BOLEH_TERMINBIT.includes(p.status),
    unduh: d ? {
      sk: d.nomorSk ? `/api/proposal/${p.id}/dokumen/sk.pdf` : null,
      st: d.nomorSt ? `/api/proposal/${p.id}/dokumen/st.pdf` : null,
    } : null,
  });
}
