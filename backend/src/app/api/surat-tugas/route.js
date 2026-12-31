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
      programStudi: { select: { kode: true, nama: true } },
      anggota: { include: { user: { select: { nidn: true, nama: true } } } },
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
      const tglMulai = typeof ft['Tanggal Mulai'] === 'string' ? ft['Tanggal Mulai'].trim() : '';
      const tglSelesai = typeof ft['Tanggal Selesai'] === 'string' ? ft['Tanggal Selesai'].trim() : '';
      const waktuDariProposal =
        (tglMulai && tglSelesai ? `${tglMulai} s/d ${tglSelesai}` : '') ||
        (typeof ft.Durasi === 'string' ? ft.Durasi.trim() : '');
      const anggotaMahasiswaProposal = Array.isArray(ft.anggotaMahasiswa) ? ft.anggotaMahasiswa : [];
      const dbAnggotaDosen = (p.anggota ?? [])
        .map((a) => ({ nama: a.user?.nama || '', nidn: a.user?.nidn || '' }))
        .filter((a) => a.nama);
      const dbNidns = new Set(dbAnggotaDosen.map((a) => a.nidn).filter(Boolean));
      const extraAnggotaDosen = Array.isArray(ft.anggotaTim)
        ? ft.anggotaTim
            .filter((m) => m && m.nama && !dbNidns.has(m.nidn))
            .map((m) => ({ nama: m.nama, nidn: m.nidn || '' }))
        : [];
      const anggotaDosenDefault = [...dbAnggotaDosen, ...extraAnggotaDosen];
      const jenisPendanaan = typeof ft['Jenis Pendanaan'] === 'string' ? ft['Jenis Pendanaan'] : '';
      const sumberDanaProposal = p.sumberDana || (
        /eksternal|dikti/i.test(jenisPendanaan) ? 'EKSTERNAL'
          : /mandiri/i.test(jenisPendanaan) ? 'MANDIRI'
            : /internal/i.test(jenisPendanaan) ? 'INTERNAL'
              : null
      );
      return {
        id: p.id,
        judul: p.judul,
        jenis: p.jenis,
        status: p.status,
        anggaran: p.anggaran,
        sumberDana: sumberDanaProposal,
        sumberDanaTersimpan: p.sumberDana || null,
        jenisPendanaanLabel: jenisPendanaan || null,
        metaSuratTugas: metaSt,
        waktuPelaksanaanDefault: metaSt?.waktuPelaksanaan || waktuDariProposal || null,
        anggotaDosenDefault,
        anggotaMahasiswaDefault:
          Array.isArray(metaSt?.anggotaMahasiswa) && metaSt.anggotaMahasiswa.length > 0
            ? metaSt.anggotaMahasiswa
            : anggotaMahasiswaProposal,
        pengusulNama: p.dosen?.nama || null,
        nidn: p.dosen?.nidn || null,
        prodi: p.programStudi?.nama || null,
        prodiKode: p.programStudi?.kode || null,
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
