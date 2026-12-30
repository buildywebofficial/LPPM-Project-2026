// GET /api/surat-tugas — proposal beserta dokumen SK/ST-nya (khusus ADMIN / KETUA).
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
      sumberDana: true,
      fieldTambahan: true,
      updatedAt: true,
      dosen: { select: { nidn: true, nama: true } },
      programStudi: { select: { nama: true } },
      anggota: {
        select: {
          user: {
            select: {
              nidn: true,
              nama: true,
              programStudi: { select: { nama: true } },
            },
          },
        },
      },
      dokumen: {
        select: {
          nomorSk: true, nomorSt: true, tanggalTerbit: true,
          fileSkPath: true, fileStPath: true,
        },
      },
    },
  });

  return apiSuccess({
    suratTugas: daftar.map((p) => {
      const ft = (p.fieldTambahan && typeof p.fieldTambahan === 'object' && !Array.isArray(p.fieldTambahan))
        ? p.fieldTambahan
        : {};
      const metaSt = ft.suratTugas || null;
      const anggotaDb = Array.isArray(p.anggota)
        ? p.anggota.map((a) => ({
            nidn: a.user?.nidn || '',
            nama: a.user?.nama || '',
            prodi: a.user?.programStudi?.nama || p.programStudi?.nama || '',
          })).filter((a) => a.nama)
        : [];
      const anggotaTim = Array.isArray(ft.anggotaTim) ? ft.anggotaTim : [];
      return {
        id: p.id,
        judul: p.judul,
        jenis: p.jenis,
        status: p.status,
        anggaran: p.anggaran,
        sumberDana: p.sumberDana || null,
        metaSuratTugas: metaSt,
        tanggalMulai: ft['Tanggal Mulai'] || null,
        tanggalSelesai: ft['Tanggal Selesai'] || null,
        durasi: ft.Durasi || null,
        anggotaDb,
        anggotaTim,
        pengusulNama: p.dosen?.nama || null,
        nidn: p.dosen?.nidn || null,
        prodi: p.programStudi?.nama || null,
        nomorSk: p.dokumen?.nomorSk || null,
        nomorSt: p.dokumen?.nomorSt || null,
        tanggalTerbit: p.dokumen?.tanggalTerbit || null,
        fileSkPath: p.dokumen?.fileSkPath || (p.dokumen?.nomorSk ? `/api/proposal/${p.id}/dokumen/sk.pdf` : null),
        fileStPath: p.dokumen?.fileStPath || (p.dokumen?.nomorSt ? `/api/proposal/${p.id}/dokumen/st.pdf` : null),
        updatedAt: p.updatedAt,
      };
    }),
    total: daftar.length,
  });
}
