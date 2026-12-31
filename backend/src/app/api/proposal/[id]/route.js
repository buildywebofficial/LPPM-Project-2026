// GET    /api/proposal/[id] — detail proposal + anggota + riwayat status
// PATCH  /api/proposal/[id] — ubah proposal (ADMIN semua status; DOSEN saat DRAFT/PERLU_REVISI)
// DELETE /api/proposal/[id] — hapus proposal (ADMIN semua status; DOSEN saat DRAFT)
import { prisma } from '@/lib/prisma';
import { proposalService } from '@/modules/proposal/service';
import { catat, AKSI } from '@/modules/audit/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { fromPrisma } from '@/lib/validate';

export async function GET(req, { params }) {
  const c = ctx(req);
  const p = await proposalService.byId(params.id);
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  // ADMIN selalu boleh.
  if (c.hasRole('ADMIN')) return lanjut();

  // Cek penugasan reviewer lebih dulu agar akun multi-role (mis. KAPRODI+REVIEWER,
  // DOSEN+REVIEWER, KETUA+REVIEWER) selalu tetap blind terhadap reviewer lain
  // dan DOSEN+REVIEWER tidak terkena 403 saat membuka tugas reviewnya.
  if (c.hasRole('REVIEWER')) {
    const tugasan = await prisma.reviews.findFirst({
      where: { proposalId: params.id, reviewerId: c.userId },
      select: { id: true },
    });
    if (tugasan) return lanjut(true);
  }

  // KAPRODI hanya boleh membaca proposal milik studinya sendiri.
  if (c.hasRole('KAPRODI')) {
    const saya = await prisma.users.findUnique({
      where: { id: c.userId }, select: { programStudiId: true },
    });
    if (p.programStudiId !== saya?.programStudiId) {
      return apiError('Proposal ini bukan milik program studi Anda.', 'FORBIDDEN', 403);
    }
    return lanjut();
  }

  // DOSEN hanya boleh membaca proposal yang ia usulkan, ketuai, atau
  // menjadi anggotanya. Tanpa ini, siapa pun dengan role DOSEN dapat
  // membaca proposal orang lain hanya dengan mengetahui ID-nya.
  if (c.hasRole('DOSEN')) {
    const saya = await prisma.users.findUnique({
      where: { id: c.userId },
      select: {
        proposalsUsul: { select: { id: true } },
        anggotaTim: { select: { proposalId: true } },
      },
    });
    const pemilik = new Set([
      p.dosenId,
      ...(saya?.proposalsUsul ?? []).map((x) => x.id),
      ...(saya?.anggotaTim ?? []).map((x) => x.proposalId),
    ]);
    if (!pemilik.has(params.id)) {
      return apiError('Proposal ini bukan milik Anda dan tidak dapat dibuka.', 'FORBIDDEN', 403);
    }
    return lanjut();
  }

  // KETUA_STIKOM dan KETUA_LPPM memegang pengawasan institusional, sehingga
  // boleh membaca seluruh proposal walau tidak terlibat dalam verifikasinya.
  if (c.hasRole('KETUA_STIKOM') || c.hasRole('KETUA_LPPM')) {
    return lanjut();
  }

  // Reviewer yang tidak ditugaskan pada proposal ini ditolak.
  if (c.hasRole('REVIEWER')) {
    return apiError('Proposal ini tidak ditugaskan kepada Anda untuk dinilai.', 'FORBIDDEN', 403);
  }

  // Role lain (PRODI) tidak berada dalam alur verifikasi proposal,
  // sehingga tidak berhak membaca isinya.
  return apiError('Role Anda tidak memiliki akses membaca proposal.', 'FORBIDDEN', 403);

  async function lanjut(blindReviewer = false) {
    const [riwayat, reviews] = await Promise.all([
      prisma.verifications.findMany({
        where: { proposalId: params.id },
        orderBy: { createdAt: 'asc' },
        select: {
          tahap: true, keputusan: true, catatan: true, createdAt: true,
          verifikator: { select: { nidn: true, nama: true } },
        },
      }),
      prisma.reviews.findMany({
        where: blindReviewer
          ? { proposalId: params.id, reviewerId: c.userId }
          : { proposalId: params.id },
        orderBy: { urutanReviewer: 'asc' },
        select: {
          id: true,
          urutanReviewer: true,
          rekomendasi: true,
          catatan: true,
          createdAt: true,
        },
      }),
    ]);
    const sanitizedReviews = reviews.filter((r) => r.rekomendasi !== null || (r.catatan && r.catatan.trim() !== ''));
    return apiSuccess({ proposal: p, riwayat, reviews: sanitizedReviews });
  }
}

export async function PATCH(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, dosenId: true, status: true, judul: true, fieldTambahan: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  const isAdmin = c.hasRole('ADMIN');
  const isOwnerEditable = p.dosenId === c.userId && (p.status === 'DRAFT' || p.status === 'PERLU_REVISI');
  if (!isAdmin && !isOwnerEditable) {
    return apiError('Anda tidak memiliki izin mengubah proposal ini.', 'FORBIDDEN', 403);
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return apiError('Body permintaan tidak valid.', 'VALIDATION', 400);
  }

  const data = {};
  if (typeof body.judul === 'string' && body.judul.trim().length >= 3) {
    data.judul = body.judul.trim();
  }
  if (typeof body.abstrak === 'string') {
    data.abstrak = body.abstrak.trim() || null;
  }
  if (body.anggaran !== undefined && body.anggaran !== null) {
    const n = Number(body.anggaran);
    if (!Number.isFinite(n) || n < 0) {
      return apiError('Anggaran tidak valid.', 'VALIDATION', 422);
    }
    data.anggaran = n;
  }
  if (body.fieldTambahan && typeof body.fieldTambahan === 'object' && !Array.isArray(body.fieldTambahan)) {
    const prev = p.fieldTambahan && typeof p.fieldTambahan === 'object' && !Array.isArray(p.fieldTambahan)
      ? p.fieldTambahan
      : {};
    data.fieldTambahan = { ...prev, ...body.fieldTambahan };
  }

  if (Object.keys(data).length === 0) {
    return apiError('Tidak ada perubahan yang dikirim.', 'VALIDATION', 422);
  }

  try {
    const updated = await prisma.proposals.update({
      where: { id: params.id },
      data,
      select: { id: true, judul: true, status: true, anggaran: true, fieldTambahan: true, updatedAt: true },
    });
    await catat({
      proposalId: p.id,
      userId: c.userId,
      aksi: AKSI.UBAH_PROPOSAL ?? 'UBAH_PROPOSAL',
      keterangan: `Proposal "${updated.judul}" diperbarui.`,
    });
    return apiSuccess({ proposal: updated, message: 'Proposal berhasil diperbarui.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Proposal' });
  }
}

export async function DELETE(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, dosenId: true, status: true, judul: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  const isAdmin = c.hasRole('ADMIN');
  const isOwnerDraft = p.dosenId === c.userId && p.status === 'DRAFT';
  if (!isAdmin && !isOwnerDraft) {
    return apiError('Penghapusan proposal khusus ADMIN LPPM (atau pengusul saat masih DRAFT).', 'FORBIDDEN', 403);
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.activityLogs.deleteMany({ where: { proposalId: p.id } });
      await tx.verifications.deleteMany({ where: { proposalId: p.id } });
      await tx.reviews.deleteMany({ where: { proposalId: p.id } });
      await tx.reviewEvaluations.deleteMany({ where: { proposalId: p.id } });
      await tx.documents.deleteMany({ where: { proposalId: p.id } });
      await tx.luaran.deleteMany({ where: { proposalId: p.id } });
      await tx.proposalMembers.deleteMany({ where: { proposalId: p.id } });
      await tx.proposals.delete({ where: { id: p.id } });
    });
    return apiSuccess({ id: p.id, message: `Proposal "${p.judul}" berhasil dihapus.` });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Proposal' });
  }
}
