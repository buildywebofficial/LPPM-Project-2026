// src/modules/verifikasi/service.js
// Verifikasi berjenjang: Admin LPPM -> Kaprodi (TI/MI) -> Admin memilih Reviewer.
//   * ADMIN hanya boleh memverifikasi tahap ADMIN (kelengkapan berkas) -> lanjut ke KAPRODI
//   * KAPRODI/PRODI hanya boleh memverifikasi tahap KAPRODI setelah tahap ADMIN disetujui -> lanjut ke MENUNGGU_REVIEW
//   * catatan WAJIB diisi saat keputusan REVISI atau TOLAK

import { prisma } from '@/lib/prisma';
import { cekTransisi, S } from '@/modules/proposal/stateMachine';

export const KEPUTUSAN = { SETUJUI: 'SETUJUI', REVISI: 'REVISI', TOLAK: 'TOLAK' };

// Keputusan -> status tujuan pada mesin transisi (Admin -> Kaprodi -> Review).
const KEPUTUSAN_KE_STATUS = {
  SETUJUI: { ADMIN: S.MENUNGGU_KAPRODI, KAPRODI: S.MENUNGGU_REVIEW },
  REVISI: { ADMIN: S.PERLU_REVISI, KAPRODI: S.PERLU_REVISI },
  TOLAK: { ADMIN: S.DITOLAK, KAPRODI: S.DITOLAK },
};

// Status yang menandai proposal sedang menunggu tahap tertentu.
const STATUS_MENUNGGU = { ADMIN: S.MENUNGGU_ADMIN, KAPRODI: S.MENUNGGU_KAPRODI };

/**
 * Validasi permintaan verifikasi tanpa menyentuh tulis data.
 * @returns {{boleh:boolean, alasan?:string, statusTujuan?:string}}
 */
export async function validasiVerifikasi({ proposal, keputusan, catatan, roles }) {
  if (keputusan === KEPUTUSAN.TOLAK) {
    return {
      boleh: false,
      alasan: 'Sistem tidak menggunakan penolakan permanen. Gunakan keputusan REVISI agar dosen dapat memperbaiki dan mengirim ulang proposal.',
    };
  }
  if (![KEPUTUSAN.SETUJUI, KEPUTUSAN.REVISI].includes(keputusan)) {
    return {
      boleh: false,
      alasan: `Keputusan tidak sah: "${keputusan}". Pilihan: SETUJUI, REVISI.`,
    };
  }

  // Tahap ditentukan dari status proposal, bukan dari input klien.
  const tahap = proposal.status === S.MENUNGGU_ADMIN ? 'ADMIN'
    : proposal.status === S.MENUNGGU_KAPRODI ? 'KAPRODI' : null;

  if (!tahap) {
    return {
      boleh: false,
      alasan: `Proposal berstatus ${proposal.status} dan tidak sedang menunggu verifikasi. Tahap aktif hanya saat ${STATUS_MENUNGGU.ADMIN} atau ${STATUS_MENUNGGU.KAPRODI}.`,
    };
  }

  // Role harus sesuai tahap: Admin memverifikasi tahap ADMIN, Kaprodi/Prodi tahap KAPRODI.
  const roleTahap = { ADMIN: ['ADMIN'], KAPRODI: ['KAPRODI', 'PRODI'] };
  if (!roles.some((r) => roleTahap[tahap].includes(r))) {
    return {
      boleh: false,
      alasan: `Tahap ${tahap} khusus role ${roleTahap[tahap].join('/')}. Role Anda: ${roles.join(', ') || '(kosong)'}.`,
    };
  }

  // Catatan wajib saat minta revisi atau menolak.
  if ((keputusan === KEPUTUSAN.REVISI || keputusan === KEPUTUSAN.TOLAK) && !catatan?.trim()) {
    return { boleh: false, alasan: `Catatan wajib diisi saat keputusan ${keputusan}.` };
  }

  // Tahap KAPRODI hanya sah setelah tahap ADMIN tercatat SETUJUI.
  if (tahap === 'KAPRODI') {
    const admin = await prisma.verifications.findUnique({
      where: { proposalId_tahap: { proposalId: proposal.id, tahap: 'ADMIN' } },
      select: { keputusan: true },
    });
    if (!admin || admin.keputusan !== KEPUTUSAN.SETUJUI) {
      return { boleh: false, alasan: 'Tahap Admin LPPM belum disetujui. Verifikasi Kaprodi belum dapat dilakukan.' };
    }
  }

  const statusTujuan = KEPUTUSAN_KE_STATUS[keputusan][tahap];
  const t = cekTransisi({ dari: proposal.status, ke: statusTujuan, roles });
  if (!t.boleh) return { boleh: false, alasan: t.alasan };

  return { boleh: true, tahap, statusTujuan };
}

/**
 * Catat keputusan verifikasi + geser status proposal dalam satu transaksi.
 */
export async function catatVerifikasi({ proposal, keputusan, catatan, userId }) {
  const v = await prisma.verifications.upsert({
    where: { proposalId_tahap: { proposalId: proposal.id, tahap: proposal.__tahap } },
    create: {
      proposalId: proposal.id,
      tahap: proposal.__tahap,
      verifikatorId: userId,
      keputusan,
      catatan: catatan?.trim() || null,
    },
    update: {
      verifikatorId: userId,
      keputusan,
      catatan: catatan?.trim() || null,
      // createdAt sengaja tidak diubah: jejak audit waktu keputusan asli hilang.
    },
    select: { id: true, tahap: true, keputusan: true, catatan: true, createdAt: true },
  });

  const baru = await prisma.proposals.update({
    where: { id: proposal.id },
    data: { status: proposal.__statusTujuan },
    select: { id: true, judul: true, status: true, updatedAt: true },
  });

  return { verifikasi: v, proposal: baru };
}
