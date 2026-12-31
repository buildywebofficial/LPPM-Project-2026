// POST /api/proposal — buat proposal baru (status DRAFT)
// GET  /api/proposal — daftar proposal sesuai peran pemohon
import { prisma } from '@/lib/prisma';
import { proposalService, validasiFieldDinamis } from '@/modules/proposal/service';
import { S } from '@/modules/proposal/stateMachine';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { proposalCreateSchema } from '@/lib/schemas';
export async function GET(req) {
  const c = ctx(req);
  const saya = await prisma.users.findUnique({
    where: { id: c.userId },
    select: { programStudiId: true },
  });
  const daftar = await proposalService.list({
    userId: c.userId,
    roles: c.roles,
    programStudiId: saya?.programStudiId ?? null,
  });
  return apiSuccess({ proposals: daftar, total: daftar.length });
}

export async function POST(req) {
  const c = ctx(req);
  if (!c.hasRole('DOSEN') && !c.hasRole('ADMIN')) {
    return apiError('Pengajuan proposal hanya dapat dilakukan oleh DOSEN.', 'FORBIDDEN', 403);
  }
  const v = parseBody(proposalCreateSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;
  const d = v.data;

  // Periode harus aktif — mencegah pengusulan di luar periode berjalan.
  const periode = await prisma.periodeAkademik.findUnique({ where: { id: d.periodeId } });
  if (!periode) return apiError('Periode akademik tidak ditemukan.', 'NOT_FOUND', 404);
  if (!periode.isActive) {
    return apiError(`Periode "${periode.nama}" tidak aktif. Pengusulan hanya bisa dilakukan pada periode berjalan.`, 'PERIODE_TIDAK_AKTIF', 409);
  }

  const prodi = await prisma.programStudi.findUnique({ where: { id: d.programStudiId } });
  if (!prodi) return apiError('Program studi tidak ditemukan.', 'NOT_FOUND', 404);

  // Validasi field dinamis terhadap konfigurasi M8 — nilai klien tidak dipercaya.
  const vf = await validasiFieldDinamis({ jenis: d.jenis, fieldTambahan: d.fieldTambahan });
  if (!vf.boleh) {
    return apiError(vf.alasan, 'VALIDATION', 422, {
      field: vf.field, detail: vf.detail,
    });
  }

  try {
    const p = await proposalService.create({
      dosenId: c.userId,
      programStudiId: d.programStudiId,
      periodeId: d.periodeId,
      jenis: d.jenis,
      judul: d.judul,
      abstrak: d.abstrak,
      anggaran: d.anggaran,
      fieldTambahan: d.fieldTambahan,
    });
    return apiSuccess({ proposal: p }, undefined, 201);
  } catch (e) {
    return fromPrisma(e, { sumber: 'Proposal' });
  }
}
