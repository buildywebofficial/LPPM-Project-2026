// POST /api/proposal/[id]/keputusan — keputusan rapat offline (tie-breaker)
// GET  /api/proposal/[id]/keputusan — baca hasil evaluasi
//
// Diperlukan HANYA pada skenario sengketa TERIMA+TOLAK, ketika mesin
// evaluateCombinedReviews menetapkan status PERLU_KEPUTUSAN dan tidak
// ada keputusan otomatis. Keputusan diambil rapat oleh ADMIN bersama KAPRODI.
import { prisma } from '@/lib/prisma';
import { S, cekTransisi } from '@/modules/proposal/stateMachine';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { beritahu, ketuaProposal, PESAN } from '@/modules/notifikasi/service';
import { catat, AKSI } from '@/modules/audit/service';
import { parseBody, fromPrisma } from '@/lib/validate';

import { keputusanSchema, KEPUTUSAN_RAPAT } from '@/lib/schemas';
// Keputusan rapat memetakan ke status proposal.

export async function POST(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) {
    return apiError('Keputusan rapat offline khusus role ADMIN.', 'FORBIDDEN', 403);
  }

  const v = parseBody(keputusanSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;
  const d = v.data;

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, judul: true, status: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  if (p.status !== S.PERLU_KEPUTUSAN) {
    return apiError(`Proposal berstatus ${p.status}. Rapat offline hanya untuk skenario ${S.PERLU_KEPUTUSAN} (reviewer berselisih).`, 'PUTUSAN_TIDAK_DIPERLUKAN', 409);
  }

  const ev = await prisma.reviewEvaluations.findUnique({ where: { proposalId: p.id } });
  if (!ev) return apiError('Hasil kombinasi reviewer belum terbentuk.', 'EVALUASI_TIDAK_DITEMUKAN', 404);
  if (ev.hasilKombinasi !== 'TERIMA_TOLAK') {
    return apiError(`Skenario ${ev.hasilKombinasi} sudah diputuskan otomatis dan tidak memerlukan rapat.`, 'SKENARIO_SALAH', 409);
  }

  const statusTujuan = KEPUTUSAN_RAPAT[d.keputusanAkhir];
  const t = cekTransisi({ dari: p.status, ke: statusTujuan, roles: c.roles });
  if (!t.boleh) return apiError(t.alasan, 'TRANSISI_TIDAK_SAHIH', 409);

  try {
    const [evaluasi, proposal] = await prisma.$transaction([
      prisma.reviewEvaluations.update({
        where: { id: ev.id },
        data: { keputusanAkhir: d.keputusanAkhir, diputuskanOleh: c.userId, catatan: d.catatan ?? null },
        select: {
          id: true, hasilKombinasi: true, keputusanAkhir: true, catatan: true,
          diputuskanOleh: true, pejabat: { select: { nidn: true, nama: true } },
        },
      }),
      prisma.proposals.update({
        where: { id: p.id },
        data: { status: statusTujuan },
        select: { id: true, judul: true, status: true, updatedAt: true },
      }),
    ]);

    // Efek samping: kabari ketua bahwa rapat sudah memutuskan.
    const ketua = await ketuaProposal(p.id);
    await beritahu(ketua, PESAN.keputusanRapat(p.judul, d.keputusanAkhir));
    await catat({
      proposalId: p.id, userId: c.userId, aksi: AKSI.KEPUTUSAN_RAPAT,
      keterangan: `Rapat offline memutuskan ${d.keputusanAkhir}${d.catatan ? ` — ${d.catatan}` : ''}.`,
    });

    return apiSuccess({
      evaluasi, proposal,
      message: `Keputusan rapat offline dicatat: ${d.keputusanAkhir}. Proposal kini berstatus ${proposal.status}.`,
    });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Keputusan' });
  }
}

export async function GET(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, dosenId: true, programStudiId: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  const isAdmin = c.hasRole('ADMIN');
  const assignedReviewer = isAdmin
    ? null
    : await prisma.reviews.findFirst({
        where: { proposalId: params.id, reviewerId: c.userId },
        select: { id: true },
      });
  if (!isAdmin && assignedReviewer) {
    return apiError('Reviewer yang ditugaskan tidak dapat mengakses ringkasan keputusan proposal ini.', 'FORBIDDEN', 403);
  }

  let isKaprodiOwnProdi = false;
  if (!isAdmin && c.hasRole('KAPRODI')) {
    const saya = await prisma.users.findUnique({
      where: { id: c.userId },
      select: { programStudiId: true },
    });
    isKaprodiOwnProdi = Boolean(saya?.programStudiId && p.programStudiId === saya.programStudiId);
  }
  const isOwner = p.dosenId === c.userId;

  if (!isAdmin && !isKaprodiOwnProdi && !isOwner) {
    return apiError('Anda tidak berhak melihat hasil evaluasi proposal ini.', 'FORBIDDEN', 403);
  }

  const ev = await prisma.reviewEvaluations.findUnique({
    where: { proposalId: params.id },
    select: {
      id: true, hasilKombinasi: true, keputusanAkhir: true, catatan: true, createdAt: true,
      pejabat: { select: { nidn: true, nama: true } },
    },
  });
  if (!ev) return apiSuccess({ evaluasi: null, pesan: 'Belum ada hasil kombinasi reviewer untuk proposal ini.' });

  // Nilai rinci hanya untuk ADMIN & KAPRODI prodi pemilik proposal (bukan reviewer yang ditugaskan).
  const bolehRinci = isAdmin || isKaprodiOwnProdi;
  const detail = bolehRinci
    ? await prisma.reviews.findMany({
        where: { proposalId: params.id },
        orderBy: { urutanReviewer: 'asc' },
        select: {
          urutanReviewer: true, skor: true, rekomendasi: true, catatan: true,
          reviewer: { select: { nidn: true, nama: true } },
        },
      })
    : undefined;

  return apiSuccess({ evaluasi: ev, ...(bolehRinci ? { detail } : {}) });
}
