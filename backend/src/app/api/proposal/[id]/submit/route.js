// POST /api/proposal/[id]/submit — kirim proposal / kirim ulang revisi
// Menerapkan mesin transisi:
//   - DRAFT | revisi dari ADMIN    -> MENUNGGU_VERIFIKASI_ADMIN
//   - revisi dari KAPRODI          -> MENUNGGU_VERIFIKASI_KAPRODI
//   - revisi dari REVIEWER         -> MENUNGGU_REVIEW (hanya reviewer yang minta revisi yang menilai ulang)
import { prisma } from '@/lib/prisma';
import { validasiFieldDinamis } from '@/modules/proposal/service';
import { cekTransisi, S } from '@/modules/proposal/stateMachine';
import { beritahu, penggunaRole, kaprodiProdi, PESAN } from '@/modules/notifikasi/service';
import { catat, AKSI } from '@/modules/audit/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { fromPrisma } from '@/lib/validate';

export async function POST(req, { params }) {
  const c = ctx(req);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: {
      id: true, dosenId: true, status: true, jenis: true,
      judul: true, programStudiId: true, fieldTambahan: true,
      periode: { select: { isActive: true, nama: true } },
      _count: { select: { anggota: true } },
    },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  // Hanya ketua pengusul (atau ADMIN) yang boleh mengirim.
  if (p.dosenId !== c.userId && !c.hasRole('ADMIN')) {
    return apiError('Hanya ketua pengusul yang boleh mengirim proposal ini.', 'FORBIDDEN', 403);
  }

  // Tentukan tahap tujuan: bila PERLU_REVISI, kembalikan langsung ke tahap yang meminta revisi.
  const isRevisiUlang = p.status === S.PERLU_REVISI;
  let statusTujuan = S.MENUNGGU_ADMIN;
  let reviewerResetIds = [];

  if (isRevisiUlang) {
    const [reviews, verifs] = await Promise.all([
      prisma.reviews.findMany({
        where: { proposalId: params.id },
        select: { id: true, reviewerId: true, rekomendasi: true },
      }),
      prisma.verifications.findMany({
        where: { proposalId: params.id },
        select: { tahap: true, keputusan: true },
      }),
    ]);

    const reviewPerluUlang = reviews.filter((r) => r.rekomendasi && r.rekomendasi !== 'TERIMA');
    const kaprodiRevisi = verifs.some((v) => v.tahap === 'KAPRODI' && v.keputusan === 'REVISI');

    if (reviewPerluUlang.length > 0) {
      statusTujuan = S.MENUNGGU_REVIEW;
      reviewerResetIds = reviewPerluUlang.map((r) => r.reviewerId);
    } else if (kaprodiRevisi) {
      statusTujuan = S.MENUNGGU_KAPRODI;
    }
  }

  // 1) Mesin transisi menolak status yang tidak sah.
  const t = cekTransisi({ dari: p.status, ke: statusTujuan, roles: c.roles });
  if (!t.boleh) return apiError(t.alasan, 'TRANSISI_TIDAK_SAHIH', 409);

  // 2) Periode masih aktif saat pengiriman.
  if (!p.periode?.isActive) {
    return apiError(`Periode "${p.periode?.nama ?? '-'}" sudah tidak aktif. Proposal tidak bisa dikirim.`, 'PERIODE_TIDAK_AKTIF', 409);
  }

  // 3) Validasi ulang field dinamis — pertahanan berlapis.
  //    Konfigurasi M8 bisa berubah sejak proposal dibuat.
  const vf = await validasiFieldDinamis({ jenis: p.jenis, fieldTambahan: p.fieldTambahan });
  if (!vf.boleh) {
    return apiError(vf.alasan, 'VALIDATION', 422, { field: vf.field, detail: vf.detail });
  }

  try {
    const baru = await prisma.$transaction(async (tx) => {
      if (isRevisiUlang && statusTujuan === S.MENUNGGU_REVIEW) {
        // Pertahankan verifikasi Admin/Kaprodi & penilaian reviewer yang sudah TERIMA.
        // Reset hanya evaluasi gabungan dan reviewer yang sebelumnya meminta REVISI.
        await tx.reviewEvaluations.deleteMany({ where: { proposalId: params.id } });
        await tx.reviews.updateMany({
          where: { proposalId: params.id, NOT: { rekomendasi: 'TERIMA' } },
          data: { skor: null, rekomendasi: null, catatan: null },
        });
      }
      return tx.proposals.update({
        where: { id: params.id },
        data: { status: statusTujuan },
        select: { id: true, judul: true, status: true, updatedAt: true,
                  programStudiId: true },
      });
    });

    // Efek samping: kabari pihak terkait + tinggalkan jejak audit.
    let message = 'Proposal dikirim — menunggu verifikasi administratif Admin LPPM.';
    let langkahBerikut = 'Admin LPPM memverifikasi kelengkapan berkas proposal ini.';

    if (statusTujuan === S.MENUNGGU_REVIEW) {
      await beritahu(reviewerResetIds, {
        judul: 'Naskah revisi siap dinilai ulang',
        pesan: `Pengusul telah mengirimkan naskah revisi untuk proposal "${baru.judul}". Silakan lakukan penilaian ulang.`,
        link: '/reviewer/tugas',
      });
      message = 'Naskah revisi dikirim langsung ke tahap Penilaian Reviewer (tanpa mengulang verifikasi Admin/Kaprodi).';
      langkahBerikut = 'Reviewer yang meminta revisi menilai ulang naskah perbaikan.';
    } else if (statusTujuan === S.MENUNGGU_KAPRODI) {
      const kaprodis = await kaprodiProdi(baru.programStudiId);
      await beritahu(kaprodis, {
        judul: 'Naskah revisi menunggu verifikasi Kaprodi',
        pesan: `Pengusul telah mengirim perbaikan untuk proposal "${baru.judul}". Silakan verifikasi ulang.`,
        link: '/kaprodi/antrean',
      });
      message = 'Naskah revisi dikirim langsung ke tahap Verifikasi Kaprodi.';
      langkahBerikut = 'Kaprodi memverifikasi ulang proposal yang telah diperbaiki.';
    } else {
      const penerima = await penggunaRole('ADMIN');
      await beritahu(penerima, PESAN.submit(baru.judul));
    }

    await catat({
      proposalId: baru.id,
      userId: c.userId,
      aksi: isRevisiUlang ? (AKSI.REVISI ?? AKSI.SUBMIT) : AKSI.SUBMIT,
      keterangan: `${isRevisiUlang ? 'Naskah revisi dikirim' : 'Proposal dikirim'} — status ${statusTujuan}.`,
    });

    return apiSuccess({
      proposal: baru,
      message,
      langkahBerikut,
    });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Proposal' });
  }
}
