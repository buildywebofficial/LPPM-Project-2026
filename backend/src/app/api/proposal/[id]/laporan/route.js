// PUT /api/proposal/[id]/laporan — simpan link laporan kemajuan/akhir.
// Kolom di Proposals: linkLaporanKemajuan, linkLaporanAkhir (Google Drive).
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

const TUNTAS = ['LOLOS', 'SELESAI'];

export async function PUT(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const body = await req.json().catch(() => null);
  const kemajuan = body?.kemajuan;
  const akhir = body?.akhir;
  const catatanKemajuan = typeof body?.catatanKemajuan === 'string' ? body.catatanKemajuan.trim() : undefined;
  const catatanAkhir = typeof body?.catatanAkhir === 'string' ? body.catatanAkhir.trim() : undefined;
  if (typeof kemajuan !== 'string' && typeof akhir !== 'string') {
    return apiError('Isi salah satu link laporan.', 'VALIDATION', 422);
  }

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, dosenId: true, status: true, judul: true, fieldTambahan: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);
  if (p.dosenId !== c.userId && !c.hasRole('ADMIN')) {
    return apiError('Laporan hanya bisa diisi pengusul.', 'FORBIDDEN', 403);
  }
  if (!TUNTAS.includes(p.status)) {
    return apiError(
      `Laporan hanya dibuka untuk proposal berstatus ${TUNTAS.join('/')} (sekarang ${p.status}).`,
      'STATUS_TIDAK_SAHIH', 409
    );
  }

  const data = {};
  if (typeof kemajuan === 'string') data.linkLaporanKemajuan = kemajuan.trim();
  if (typeof akhir === 'string') data.linkLaporanAkhir = akhir.trim();

  if (catatanKemajuan !== undefined || catatanAkhir !== undefined) {
    const prevFt =
      p.fieldTambahan && typeof p.fieldTambahan === 'object' && !Array.isArray(p.fieldTambahan)
        ? p.fieldTambahan
        : {};
    const prevLap =
      prevFt.laporan && typeof prevFt.laporan === 'object' && !Array.isArray(prevFt.laporan)
        ? prevFt.laporan
        : {};
    data.fieldTambahan = {
      ...prevFt,
      laporan: {
        ...prevLap,
        ...(catatanKemajuan !== undefined ? { catatanKemajuan, updatedKemajuanAt: new Date().toISOString() } : {}),
        ...(catatanAkhir !== undefined ? { catatanAkhir, updatedAkhirAt: new Date().toISOString() } : {}),
      },
    };
  }

  const updated = await prisma.proposals.update({
    where: { id: p.id },
    data,
    select: { linkLaporanKemajuan: true, linkLaporanAkhir: true, fieldTambahan: true },
  });

  const lapMeta =
    updated.fieldTambahan && typeof updated.fieldTambahan === 'object' && !Array.isArray(updated.fieldTambahan)
      ? updated.fieldTambahan.laporan || null
      : null;

  return apiSuccess({
    proposal: {
      id: p.id,
      judul: p.judul,
      linkLaporanKemajuan: updated.linkLaporanKemajuan,
      linkLaporanAkhir: updated.linkLaporanAkhir,
      laporanMeta: lapMeta,
    },
  });
}
