// GET /api/proposal/[id]/riwayat — timeline audit satu proposal
// Dapat dilihat ketua pengusul, Kaprodi, dan Admin.
import { prisma } from '@/lib/prisma';
import { ringkasLog, AKSI } from '@/modules/audit/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function GET(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, judul: true, status: true, dosenId: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  // Ketua pengusul selalu boleh; selain itu khusus Kaprodi / Admin.
  const boleh = p.dosenId === c.userId
    || c.hasRole('ADMIN') || c.hasRole('KAPRODI');
  if (!boleh) {
    return apiError('Riwayat proposal hanya dapat dilihat ketua pengusul, Kaprodi, dan Admin.', 'FORBIDDEN', 403);
  }

  const baris = await prisma.activityLogs.findMany({
    where: { proposalId: params.id },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true, aksi: true, keterangan: true, createdAt: true,
      user: { select: { nidn: true, nama: true } },
      proposal: { select: { id: true, judul: true, status: true } },
    },
  });

  const isPriv = c.hasRole('ADMIN') || c.hasRole('KAPRODI');
  const riwayat = baris.map((row) => {
    const item = ringkasLog(row);
    if (!isPriv) {
      // Jaga isolasi double-blind untuk pengusul: jangan bocorkan NIDN/nama reviewer
      const aksiLower = String(row.aksi || '').toLowerCase();
      if (
        aksiLower === AKSI.PENUGASAN_REVIEWER ||
        aksiLower === 'penugasan_reviewer' ||
        /reviewer\s*1\s*&\s*2\s*ditugaskan/i.test(String(item.keterangan || ''))
      ) {
        item.keterangan = 'Tim Reviewer Independen (Reviewer 1 & Reviewer 2) telah ditugaskan.';
      }
      if (aksiLower === AKSI.PENILAIAN || aksiLower === AKSI.HASIL_KOMBINASI || aksiLower === 'penilaian') {
        item.pelaku = { nama: 'Tim Reviewer (Double-Blind)', nidn: '—' };
      }
    }
    return item;
  });

  return apiSuccess({
    proposal: { id: p.id, judul: p.judul, status: p.status },
    jumlah: riwayat.length,
    riwayat,
  });
}
