// GET /api/surat-tugas — proposal beserta dokumen SK/ST-nya (khusus ADMIN).
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN') && !c.hasRole('KETUA_LPPM') && !c.hasRole('KETUA_STIKOM')) {
    return apiError('Daftar surat tugas khusus role ADMIN / KETUA.', 'FORBIDDEN', 403);
  }

  const daftar = await prisma.proposals.findMany({
    where: { status: { in: ['LOLOS', 'SELESAI', 'MENUNGGU_SK_ST', 'PERLU_KEPUTUSAN'] } },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      judul: true,
      jenis: true,
      status: true,
      anggaran: true,
      updatedAt: true,
      dosen: { select: { nidn: true, nama: true } },
      programStudi: { select: { nama: true } },
      dokumen: {
        select: {
          nomorSk: true, nomorSt: true, tanggalTerbit: true,
          fileSkPath: true, fileStPath: true,
        },
      },
    },
  });

  return apiSuccess({
    suratTugas: daftar.map((p) => ({
      id: p.id,
      judul: p.judul,
      jenis: p.jenis,
      status: p.status,
      anggaran: p.anggaran,
      pengusulNama: p.dosen?.nama || null,
      nidn: p.dosen?.nidn || null,
      prodi: p.programStudi?.nama || null,
      nomorSk: p.dokumen?.nomorSk || null,
      nomorSt: p.dokumen?.nomorSt || null,
      tanggalTerbit: p.dokumen?.tanggalTerbit || null,
      fileSkPath: p.dokumen?.fileSkPath || null,
      fileStPath: p.dokumen?.fileStPath || null,
      updatedAt: p.updatedAt,
    })),
    total: daftar.length,
  });
}
