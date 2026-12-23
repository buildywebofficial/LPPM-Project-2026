// GET /api/publikasi — daftar publikasi (luaran bertipe jurnal) untuk portal publik.
export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { apiSuccess } from '@/lib/api';

export async function GET() {
  const daftar = await prisma.luaran.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      proposal: {
        select: {
          id: true, judul: true, jenis: true, status: true,
          dosen: { select: { nidn: true, nama: true } },
        },
      },
    },
  });

  const publikasi = daftar.map((l) => {
    const ft = l.fieldTambahan || {};
    return {
      id: l.id,
      judul: ft.judul || l.proposal?.judul || '',
      penulis: ft.penulis || l.proposal?.dosen?.nama || '',
      namaJurnal: l.namaJurnal || ft.penerbit || '',
      volume: l.volume || '',
      nomor: l.nomor || '',
      tahun: l.tahun || null,
      doi: ft.doi || '',
      url: ft.buktiUrl || '',
      keywords: ft.keywords || '',
      abstract: ft.abstract || '',
      kategori: ft.kategori || 'jurnal',
      jenis: l.proposal?.jenis || null,
      status: l.proposal?.status || null,
      createdAt: l.createdAt,
    };
  });

  // Statistik terhitung dari data, bukan angka mati.
  const jurnalUnik = new Set(
    publikasi.map((x) => x.namaJurnal).filter(Boolean)
  );
  const artikelJurnal = publikasi.filter((x) => x.kategori === "jurnal").length;
  const prosiding = publikasi.filter((x) => x.kategori === "prosiding").length;

  return apiSuccess({
    publikasi,
    total: publikasi.length,
    statistik: {
      jurnalTerakreditasi: jurnalUnik.size,
      artikelNasional: artikelJurnal,
      prosidingSeminar: prosiding,
    },
  });
}
