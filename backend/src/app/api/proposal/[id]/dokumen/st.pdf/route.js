// GET /api/proposal/[id]/dokumen/st.pdf — unduh Surat Tugas (otomatis pilih templat Penelitian PH-I atau Pengabdian PKM-I + SPPD)
import { prisma } from '@/lib/prisma';
import { templateSt } from '@/modules/dokumen/pdf-template';
import { apiError, ctx } from '@/lib/api';

const JENIS_PROPOSAL = {
  PENELITIAN: 'Penelitian',
  PENGABDIAN: 'Pengabdian kepada Masyarakat',
  KKN: 'Kuliah Kerja Nyata',
};

async function renderPdf(html) {
  const puppeteer = (await import('puppeteer-core')).default;
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    headless: true,
    env: { ...process.env, XDG_CONFIG_HOME: '/tmp', XDG_CACHE_HOME: '/tmp' },
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    return await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', bottom: '0', left: '0', right: '0' },
    });
  } finally {
    await browser.close();
  }
}

export async function GET(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const dok = await prisma.documents.findUnique({
    where: { proposalId: params.id },
    select: { nomorSk: true, nomorSt: true, tanggalTerbit: true },
  });
  if (!dok) return apiError('Dokumen belum diterbitkan untuk proposal ini.', 'DOKUMEN_TIDAK_ADA', 404);
  if (!dok.nomorSt) return apiError('Surat Tugas belum terbit.', 'NOMOR_BELUM_ADA', 404);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: {
      judul: true,
      jenis: true,
      anggaran: true,
      sumberDana: true,
      fieldTambahan: true,
      programStudi: { select: { kode: true, nama: true } },
      periode: { select: { nama: true } },
      dosen: { select: { nidn: true, nama: true } },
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
    },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  const ft = (p.fieldTambahan && typeof p.fieldTambahan === 'object' && !Array.isArray(p.fieldTambahan))
    ? p.fieldTambahan
    : {};
  const meta = (ft.suratTugas && typeof ft.suratTugas === 'object') ? ft.suratTugas : {};
  const dbAnggota = (p.anggota ?? []).map((a) => ({
    nama: a.user?.nama,
    nidn: a.user?.nidn,
    prodi: a.user?.programStudi?.nama || p.programStudi?.nama || '-',
  }));
  const dbNidns = new Set(dbAnggota.map((a) => a.nidn).filter(Boolean));
  const extraTim = Array.isArray(ft.anggotaTim)
    ? ft.anggotaTim
        .filter((m) => m && m.nama && !dbNidns.has(m.nidn))
        .map((m) => ({ nama: m.nama, nim: m.nidn || '-', prodi: p.programStudi?.nama || '-' }))
    : [];
  const mhsMeta = Array.isArray(meta.anggotaMahasiswa) && meta.anggotaMahasiswa.length > 0
    ? meta.anggotaMahasiswa
    : (Array.isArray(ft.anggotaMahasiswa) ? ft.anggotaMahasiswa : []);
  const anggotaMahasiswa = [
    ...mhsMeta,
    ...extraTim,
  ];
  const tglMulai = typeof ft['Tanggal Mulai'] === 'string' ? ft['Tanggal Mulai'].trim() : '';
  const tglSelesai = typeof ft['Tanggal Selesai'] === 'string' ? ft['Tanggal Selesai'].trim() : '';
  const waktuDefault = (tglMulai && tglSelesai ? `${tglMulai} s/d ${tglSelesai}` : '') || ft.Durasi;

  const html = templateSt({
    jenis: p.jenis,
    nomorSk: dok.nomorSk,
    nomorSt: dok.nomorSt,
    tanggalTerbit: dok.tanggalTerbit,
    judul: p.judul,
    jenisLabel: JENIS_PROPOSAL[p.jenis] ?? p.jenis,
    ketuaNama: p.dosen?.nama,
    ketuaNidn: p.dosen?.nidn,
    prodi: p.programStudi ? `${p.programStudi.nama} (${p.programStudi.kode})` : '-',
    prodiNama: p.programStudi?.nama ?? '-',
    periode: p.periode?.nama ?? '-',
    sumberDanaLabel: p.sumberDana ?? 'MANDIRI',
    anggaran: p.anggaran,
    anggota: dbAnggota,
    waktuPelaksanaan: meta.waktuPelaksanaan || waktuDefault,
    tempat: meta.tempat,
    alamatTujuan: meta.alamatTujuan,
    transportasi: meta.transportasi,
    keteranganLain: meta.keteranganLain,
    anggotaMahasiswa,
  });

  const pdf = await renderPdf(html);
  const namaFile = `${dok.nomorSt.replace(/[\/\s]+/g, '-')}.pdf`;
  const isDownload = new URL(req.url).searchParams.get('download') === '1';
  return new Response(pdf, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(pdf.length),
      'Content-Disposition': `${isDownload ? 'attachment' : 'inline'}; filename="${namaFile}"`,
      'Cache-Control': 'no-store',
    },
  });
}
