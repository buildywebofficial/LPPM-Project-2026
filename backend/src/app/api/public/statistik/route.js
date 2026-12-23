// GET /api/public/statistik — agregat usulan untuk beranda & halaman analisis publik (tanpa login)
// Hanya angka agregat dari database, tanpa data identitas pengusul/detail sensitif.
export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { apiSuccess } from '@/lib/api';

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function kategoriStatus(status) {
  if (status === 'SELESAI' || status === 'LOLOS') return 'selesai';
  if (status === 'DITOLAK') return 'ditolak';
  return 'dalamProses';
}

export async function GET() {
  const [proposals, prodis, totalLuaran, anggotaTim, periodeAktif] = await Promise.all([
    prisma.proposals.findMany({
      select: {
        jenis: true,
        status: true,
        anggaran: true,
        dosenId: true,
        programStudiId: true,
        createdAt: true,
      },
    }),
    prisma.programStudi.findMany({
      select: { id: true, kode: true, nama: true },
      orderBy: { kode: 'asc' },
    }),
    prisma.luaran.count(),
    prisma.proposalMembers.findMany({
      select: { userId: true },
    }),
    prisma.periodeAkademik.findFirst({
      where: { isActive: true },
      select: { nama: true, tahunMulai: true },
    }),
  ]);

  const total = proposals.length;
  const pct = (n) => (total > 0 ? Math.round((n / total) * 1000) / 10 : 0);

  let penelitian = 0;
  let pengabdian = 0;
  let kkn = 0;
  let selesai = 0;
  let dalamProses = 0;
  let ditolak = 0;
  let totalAnggaran = 0;
  const dosenUnik = new Set();

  // Agregat per prodi
  const prodiMap = new Map(
    prodis.map((p) => [
      p.id,
      {
        kode: p.kode,
        nama: p.nama,
        total: 0,
        penelitian: 0,
        pengabdian: 0,
        kkn: 0,
        selesai: 0,
        dalamProses: 0,
        ditolak: 0,
      },
    ])
  );

  // Siapkan bucket 6 bulan terakhir (berdasarkan bulan terbaru dari data atau bulan berjalan)
  const now = new Date();
  const bulanBuckets = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = `${NAMA_BULAN[d.getMonth()]} '${String(d.getFullYear()).slice(-2)}`;
    bulanBuckets.push({
      key,
      label,
      total: 0,
      selesai: 0,
      dalamProses: 0,
      ditolak: 0,
    });
  }
  const bulanMap = new Map(bulanBuckets.map((b) => [b.key, b]));

  for (const p of proposals) {
    if (p.jenis === 'PENELITIAN') penelitian++;
    else if (p.jenis === 'PENGABDIAN') pengabdian++;
    else if (p.jenis === 'KKN') kkn++;

    const kat = kategoriStatus(p.status);
    if (kat === 'selesai') selesai++;
    else if (kat === 'ditolak') ditolak++;
    else dalamProses++;

    if (p.anggaran != null) {
      totalAnggaran += Number(p.anggaran) || 0;
    }
    if (p.dosenId) dosenUnik.add(p.dosenId);

    const row = prodiMap.get(p.programStudiId);
    if (row) {
      row.total++;
      if (p.jenis === 'PENELITIAN') row.penelitian++;
      else if (p.jenis === 'PENGABDIAN') row.pengabdian++;
      else if (p.jenis === 'KKN') row.kkn++;
      row[kat]++;
    }

    if (p.createdAt) {
      const dt = new Date(p.createdAt);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const bucket = bulanMap.get(key);
      if (bucket) {
        bucket.total++;
        bucket[kat]++;
      }
    }
  }

  for (const a of anggotaTim) {
    if (a.userId) dosenUnik.add(a.userId);
  }

  return apiSuccess({
    // Format lama (dipakai beranda `/`)
    totalUsulan: total,
    tahunAnggaran: periodeAktif?.tahunMulai ?? now.getFullYear(),
    periodeAktif: periodeAktif?.nama ?? null,
    rincian: [
      { label: 'Penelitian', jumlah: penelitian, persen: pct(penelitian) },
      { label: 'Pengabdian Masyarakat', jumlah: pengabdian, persen: pct(pengabdian) },
      { label: 'Kuliah Kerja Nyata (KKN)', jumlah: kkn, persen: pct(kkn) },
    ],
    // Agregat lengkap untuk halaman `/analisis`
    ringkasan: {
      total,
      selesai,
      dalamProses,
      ditolak,
      rasioKeberhasilan: pct(selesai),
      rasioPenolakan: pct(ditolak),
    },
    perJenis: {
      penelitian,
      pengabdian,
      kkn,
    },
    perProdi: Array.from(prodiMap.values()),
    trenBulanan: bulanBuckets,
    anggaran: {
      totalAnggaran,
      totalDosenTerlibat: dosenUnik.size,
      totalLuaran,
    },
  });
}
