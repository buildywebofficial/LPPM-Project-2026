// src/modules/dokumen/service.js
// Penerbitan SK & ST: sumber dana, penomoran otomatis resmi LPPM STIKOM PGRI Banyuwangi.
import { prisma } from '@/lib/prisma';

export const SUMBER_DANA = ['INTERNAL', 'EKSTERNAL', 'MANDIRI'];

// Status yang boleh menerbitkan dokumen: sudah lolos penilaian reviewer.
export const STATUS_BOLEH_TERMINBIT = ['LOLOS', 'MENUNGGU_SK_ST'];

const BULAN_ROMAWI = [
  'I', 'II', 'III', 'IV', 'V', 'VI',
  'VII', 'VIII', 'IX', 'X', 'XI', 'XII',
];

function bulanRomawi(tanggal) {
  const d = tanggal ? new Date(tanggal) : new Date();
  const idx = Number.isNaN(d.getTime()) ? new Date().getMonth() : d.getMonth();
  return BULAN_ROMAWI[idx] || 'I';
}

/**
 * Penomoran otomatis tahunan:
 * - SK         : SK/LPPM/0001/2026
 * - ST Penelitian (PH-I) : 01/LPPM-STIKOM BWI/PH-I/IV/2026
 * - ST Pengabdian (PKM-I): 001/LPPM-STIKOM BWI/PKM-I/VII/2026
 * Nomor dihitung dari record yang sudah ada pada tahun berjalan, lalu
 * dijamin unik oleh unique index di database.
 */
function susunNomorSk(urutan, tahun) {
  return `SK/LPPM/${String(urutan).padStart(4, '0')}/${tahun}`;
}

function susunNomorSt(urutan, jenisProposal, tanggal, tahun) {
  const isPkm = jenisProposal === 'PENGABDIAN' || jenisProposal === 'KKN';
  const kode = isPkm ? 'PKM-I' : 'PH-I';
  const pad = isPkm ? 3 : 2;
  const romawi = bulanRomawi(tanggal);
  return `${String(urutan).padStart(pad, '0')}/LPPM-STIKOM BWI/${kode}/${romawi}/${tahun}`;
}

async function nomorBerikutnyaSk(tahun, tx = prisma) {
  const pola = `SK/LPPM/%/${tahun}`;
  const row = await tx.$queryRaw`
    SELECT nomor_sk AS nomor FROM documents
    WHERE nomor_sk LIKE ${pola}
    ORDER BY CAST(SUBSTRING_INDEX(SUBSTRING_INDEX(nomor_sk, '/', 3), '/', -1) AS UNSIGNED) DESC
    LIMIT 1`;
  const terakhir = row?.[0]?.nomor;
  const urut = terakhir ? parseInt(String(terakhir).split('/')[2], 10) + 1 : 1;
  return { urutan: urut, nomor: susunNomorSk(urut, tahun) };
}

async function nomorBerikutnyaSt(jenisProposal, tanggal, tahun, tx = prisma) {
  const isPkm = jenisProposal === 'PENGABDIAN' || jenisProposal === 'KKN';
  const kode = isPkm ? 'PKM-I' : 'PH-I';
  const pola = `%/LPPM-STIKOM BWI/${kode}/%/${tahun}`;
  const row = await tx.$queryRaw`
    SELECT nomor_st AS nomor FROM documents
    WHERE nomor_st LIKE ${pola}
    ORDER BY CAST(SUBSTRING_INDEX(nomor_st, '/', 1) AS UNSIGNED) DESC
    LIMIT 1`;
  const terakhir = row?.[0]?.nomor;
  const parsed = terakhir ? parseInt(String(terakhir).split('/')[0], 10) : 0;
  const urut = Number.isFinite(parsed) && parsed > 0 ? parsed + 1 : 1;
  return { urutan: urut, nomor: susunNomorSt(urut, jenisProposal, tanggal, tahun) };
}

/**
 * Terbitkan SK (dan ST bila diminta) untuk satu proposal.
 * Semua pemeriksaan berjalan di dalam transaksi agar tidak ada celah
 * antara "dicek" dan "ditulis".
 */
export async function terbitkanDokumen({ proposal, jenis, userId, tahun, tanggalTerbit, nomorSurat }) {
  const tgl = tanggalTerbit && !Number.isNaN(new Date(tanggalTerbit).getTime())
    ? new Date(tanggalTerbit)
    : new Date();
  const tahunEfektif = tahun || tgl.getFullYear();

  return prisma.$transaction(async (tx) => {
    const existing = await tx.documents.findUnique({
      where: { proposalId: proposal.id },
    });

    if (jenis === 'SK' && existing?.nomorSk) {
      return {
        gagal: 409,
        code: 'SK_SUDAH_TERBIT',
        pesan: `SK sudah terbit dengan nomor ${existing.nomorSk}.`,
      };
    }
    if (jenis === 'ST' && existing?.nomorSt) {
      return {
        gagal: 409,
        code: 'ST_SUDAH_TERBIT',
        pesan: `ST sudah terbit dengan nomor ${existing.nomorSt}.`,
      };
    }
    // ST mensyaratkan SK lebih dulu — surat tugas tidak mendahului keputusan.
    if (jenis === 'ST' && !existing?.nomorSk) {
      return {
        gagal: 409,
        code: 'SK_BELUM_TERBIT',
        pesan: 'Surat Tugas hanya dapat diterbitkan setelah SK terbit.',
      };
    }

    const manual = typeof nomorSurat === 'string' && nomorSurat.trim().length > 0
      ? nomorSurat.trim()
      : null;

    const nSk = jenis === 'SK'
      ? (manual ? { nomor: manual } : await nomorBerikutnyaSk(tahunEfektif, tx))
      : null;
    const nSt = jenis === 'ST'
      ? (manual ? { nomor: manual } : await nomorBerikutnyaSt(proposal.jenis, tgl, tahunEfektif, tx))
      : null;

    const data = {
      dibuatOleh: userId,
      tanggalTerbit: tgl,
      ...(nSk ? { nomorSk: nSk.nomor } : {}),
      ...(nSt ? { nomorSt: nSt.nomor } : {}),
    };

    const dok = await tx.documents.upsert({
      where: { proposalId: proposal.id },
      create: { proposalId: proposal.id, ...data },
      update: data,
      select: {
        id: true, nomorSk: true, nomorSt: true, tanggalTerbit: true,
        pembuat: { select: { nidn: true, nama: true } },
      },
    });

    return {
      dokumen: dok,
      ...(nSk ? { nomorSk: nSk.nomor } : {}),
      ...(nSt ? { nomorSt: nSt.nomor } : {}),
    };
  });
}
