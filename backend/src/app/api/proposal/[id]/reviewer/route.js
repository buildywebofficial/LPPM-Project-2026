// POST /api/proposal/[id]/reviewer — tugaskan Reviewer 1 & Reviewer 2
// Kolom urutan_reviewer (1|2) menggantikan kolom lama reviewer2_id yang bermasalah:
// satu reviewer dapat menilai banyak proposal tanpa harus mencocokkan baris.
import { prisma } from '@/lib/prisma';
import { S, cekTransisi } from '@/modules/proposal/stateMachine';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { beritahu, PESAN } from '@/modules/notifikasi/service';
import { catat, AKSI } from '@/modules/audit/service';
import { parseBody, fromPrisma } from '@/lib/validate';

import { reviewerTugaskanSchema } from '@/lib/schemas';
export async function POST(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Penugasan reviewer khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  const rawBody = await req.json().catch(() => null);
  const v = parseBody(reviewerTugaskanSchema, rawBody);
  if (!v.ok) return v.res;
  const daftar = v.data.reviewer;
  const deadline = typeof rawBody?.deadline === 'string' ? rawBody.deadline.trim() : undefined;
  const instruksi = typeof rawBody?.instruksi === 'string' ? rawBody.instruksi.trim() : undefined;

  // urutan harus 1 dan 2 — tidak boleh dua kali urutan yang sama
  const urutan = daftar.map((r) => r.urutanReviewer).sort().join(',');
  if (urutan !== '1,2') {
    return apiError('Penugasan harus memuat urutanReviewer 1 dan 2.', 'VALIDATION', 422);
  }

  // kedua reviewer harus orang berbeda
  const nidn = daftar.map((r) => r.nidn);
  if (nidn[0] === nidn[1]) {
    return apiError('Reviewer 1 dan Reviewer 2 harus orang yang berbeda.', 'VALIDATION', 422);
  }

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, judul: true, status: true, dosenId: true, programStudiId: true, fieldTambahan: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  // Penugasan hanya boleh saat proposal sudah lolos verifikasi Admin dan Kaprodi.
  if (p.status !== S.MENUNGGU_REVIEW) {
    return apiError(`Proposal berstatus ${p.status}. Penugasan reviewer hanya dapat dilakukan setelah verifikasi Admin dan Kaprodi disetujui (status ${S.MENUNGGU_REVIEW}).`, 'PENUGASAN_TIDAK_SAHIH', 409);
  }

  // Reviewer tidak boleh menilai proposal miliknya sendiri, dan wajib ber-role REVIEWER.
  // UserRoles.role adalah enum skalar RoleName, bukan relasi ke tabel terpisah.
  const [pengguna, anggota] = await Promise.all([
    prisma.users.findMany({
      where: { nidn: { in: nidn } },
      select: {
        id: true, nidn: true, nama: true, programStudiId: true,
        roles: { select: { role: true } },
      },
    }),
    prisma.proposalMembers.findMany({
      where: { proposalId: p.id },
      select: { userId: true },
    }),
  ]);
  const anggotaIds = new Set(anggota.map((a) => a.userId));

  for (const r of daftar) {
    const u = pengguna.find((x) => x.nidn === r.nidn);
    if (!u) return apiError(`NIDN ${r.nidn} tidak terdaftar.`, 'PENGGUNA_TIDAK_DITEMUKAN', 404);
    if (u.id === p.dosenId) {
      return apiError(`NIDN ${r.nidn} adalah pengusul proposal ini.`, 'REVIEWER_KONFLIK_KEPENTINGAN', 409);
    }
    if (anggotaIds.has(u.id)) {
      return apiError(`NIDN ${r.nidn} adalah anggota tim proposal ini.`, 'REVIEWER_KONFLIK_KEPENTINGAN', 409);
    }
    const roles = u.roles.map((x) => x.role);
    if (!roles.includes('REVIEWER')) {
      return apiError(`NIDN ${r.nidn} tidak memiliki role REVIEWER.`, 'BUKAN_REVIEWER', 409);
    }
  }

  try {
    const hasil = await prisma.$transaction(async (tx) => {
      const out = [];
      for (const r of daftar) {
        const u = pengguna.find((x) => x.nidn === r.nidn);
        const lama = await tx.reviews.findUnique({
          where: {
            proposalId_urutanReviewer: { proposalId: p.id, urutanReviewer: r.urutanReviewer },
          },
          select: { reviewerId: true, rekomendasi: true },
        });
        const pertahankanTerima = lama && lama.reviewerId === u.id && lama.rekomendasi === 'TERIMA';
        const row = await tx.reviews.upsert({
          where: {
            proposalId_urutanReviewer: { proposalId: p.id, urutanReviewer: r.urutanReviewer },
          },
          create: { proposalId: p.id, reviewerId: u.id, urutanReviewer: r.urutanReviewer },
          update: pertahankanTerima
            ? { reviewerId: u.id }
            : { reviewerId: u.id, skor: null, rekomendasi: null, catatan: null },
          select: {
            id: true, urutanReviewer: true, skor: true, rekomendasi: true,
            // reviewerId wajib ikut dipilih — dipakai sebagai penerima notifikasi.
            reviewerId: true,
            reviewer: { select: { nidn: true, nama: true } },
          },
        });
        out.push({ ...row, _dipertahankan: Boolean(pertahankanTerima) });
      }
      if (deadline !== undefined || instruksi !== undefined) {
        const ft = (p.fieldTambahan && typeof p.fieldTambahan === 'object' && !Array.isArray(p.fieldTambahan))
          ? p.fieldTambahan : {};
        const prevPenugasan = (ft.penugasan && typeof ft.penugasan === 'object') ? ft.penugasan : {};
        await tx.proposals.update({
          where: { id: p.id },
          data: {
            fieldTambahan: {
              ...ft,
              penugasan: {
                ...prevPenugasan,
                ...(deadline !== undefined ? { deadline } : {}),
                ...(instruksi !== undefined ? { instruksi } : {}),
              },
            },
          },
        });
      }
      return out;
    });

    // Efek samping: kabari tiap reviewer yang baru ditugaskan / perlu menilai ulang.
    for (const h of hasil) {
      if (h._dipertahankan) continue;
      await beritahu(h.reviewerId, PESAN.ditugaskanReviewer(p.judul, h.urutanReviewer));
    }
    const reviewerResp = hasil.map(({ _dipertahankan, ...rest }) => rest);
    await catat({
      proposalId: p.id, userId: c.userId, aksi: AKSI.PENUGASAN_REVIEWER,
      keterangan: 'Reviewer 1 & 2 telah ditugaskan.',
    });

    return apiSuccess({
      proposal: { id: p.id, judul: p.judul, status: p.status },
      reviewer: reviewerResp,
      message: 'Reviewer 1 dan Reviewer 2 ditugaskan.',
      catatan: 'Sistem blind review: kedua reviewer tidak dapat melihat nilai satu sama lain.',
    }, undefined, 201);
  } catch (e) {
    return fromPrisma(e, { sumber: 'Penugasan' });
  }
}

export async function GET(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Daftar penugasan reviewer khusus ADMIN.', 'FORBIDDEN', 403);
  }
  const daftar = await prisma.reviews.findMany({
    where: { proposalId: params.id },
    orderBy: { urutanReviewer: 'asc' },
    select: {
      id: true, urutanReviewer: true, skor: true, rekomendasi: true,
      reviewer: { select: { nidn: true, nama: true } },
    },
  });
  return apiSuccess({ jumlah: daftar.length, penugasan: daftar });
}
