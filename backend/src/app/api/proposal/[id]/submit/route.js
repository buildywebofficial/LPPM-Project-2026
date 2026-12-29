// POST /api/proposal/[id]/submit — kirim proposal
// Menerapkan mesin transisi: DRAFT | PERLU_REVISI -> MENUNGGU_VERIFIKASI_ADMIN
import { prisma } from '@/lib/prisma';
import { proposalService, validasiFieldDinamis } from '@/modules/proposal/service';
import { cekTransisi, S } from '@/modules/proposal/stateMachine';
import { beritahu, penggunaRole, PESAN } from '@/modules/notifikasi/service';
import { catat, AKSI } from '@/modules/audit/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { fromPrisma } from '@/lib/validate';

export async function POST(req, { params }) {
  const c = ctx(req);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: {
      id: true, dosenId: true, status: true, jenis: true,
      judul: true, fieldTambahan: true, periode: { select: { isActive: true, nama: true } },
      _count: { select: { anggota: true } },
    },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  // Hanya ketua pengusul (atau ADMIN) yang boleh mengirim.
  if (p.dosenId !== c.userId && !c.hasRole('ADMIN')) {
    return apiError('Hanya ketua pengusul yang boleh mengirim proposal ini.', 'FORBIDDEN', 403);
  }

  // 1) Mesin transisi menolak status yang tidak sah.
  const t = cekTransisi({ dari: p.status, ke: S.MENUNGGU_ADMIN, roles: c.roles });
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
    const isRevisiUlang = p.status === S.PERLU_REVISI;
    const baru = await prisma.$transaction(async (tx) => {
      if (isRevisiUlang) {
        // Reset verifikasi & penugasan reviewer sebelumnya agar siklus revisi berjalan bersih:
        // Admin -> Kaprodi -> Admin memilih reviewer lagi -> Reviewer menilai lagi.
        await tx.verifications.deleteMany({ where: { proposalId: params.id } });
        await tx.reviews.deleteMany({ where: { proposalId: params.id } });
        await tx.reviewEvaluations.deleteMany({ where: { proposalId: params.id } });
      }
      return tx.proposals.update({
        where: { id: params.id },
        data: { status: S.MENUNGGU_ADMIN },
        select: { id: true, judul: true, status: true, updatedAt: true,
                  programStudiId: true },
      });
    });

    // Efek samping: kabari Admin LPPM + tinggalkan jejak audit.
    const penerima = await penggunaRole('ADMIN');
    await beritahu(penerima, PESAN.submit(baru.judul));
    await catat({ proposalId: baru.id, userId: c.userId, aksi: AKSI.SUBMIT,
                  keterangan: `Proposal dikirim — status ${S.MENUNGGU_ADMIN}.` });

    return apiSuccess({
      proposal: baru,
      message: `Proposal dikirim — menunggu verifikasi administratif Admin LPPM.`,
      langkahBerikut: 'Admin LPPM memverifikasi kelengkapan berkas proposal ini.',
    });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Proposal' });
  }
}
