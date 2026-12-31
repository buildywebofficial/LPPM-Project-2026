// POST /api/proposal/[id]/verifikasi — verifikasi berjenjang Admin LPPM -> Kaprodi
// Tahap ditentukan dari status proposal, bukan dari body permintaan,
// sehingga klien tidak dapat melompati tahap.
import { prisma } from '@/lib/prisma';
import { validasiVerifikasi, catatVerifikasi, KEPUTUSAN } from '@/modules/verifikasi/service';
import { beritahu, ketuaProposal, kaprodiProdi, penggunaRole, PESAN } from '@/modules/notifikasi/service';
import { catat, AKSI } from '@/modules/audit/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { proposalVerifikasiSchema } from '@/lib/schemas';
export async function POST(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);
  if (!c.hasRole('ADMIN') && !c.hasRole('KAPRODI') && !c.hasRole('PRODI')) {
    return apiError('Verifikasi proposal khusus role ADMIN atau KAPRODI.', 'FORBIDDEN', 403);
  }

  const v = parseBody(proposalVerifikasiSchema, await req.json().catch(() => null));
  if (!v.ok) return v.res;
  const d = v.data;

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, judul: true, status: true, jenis: true, programStudiId: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  // Isolasi lintas prodi: Kaprodi/Prodi hanya boleh memverifikasi proposal prodinya sendiri.
  if (!c.hasRole('ADMIN') && (c.hasRole('KAPRODI') || c.hasRole('PRODI'))) {
    const saya = await prisma.users.findUnique({
      where: { id: c.userId },
      select: { programStudiId: true },
    });
    if (!saya?.programStudiId || p.programStudiId !== saya.programStudiId) {
      return apiError('Tidak berwenang memverifikasi proposal dari program studi lain.', 'FORBIDDEN', 403);
    }
  }

  const hasil = await validasiVerifikasi({
    proposal: p,
    keputusan: d.keputusan,
    catatan: d.catatan,
    roles: c.roles,
  });
  if (!hasil.boleh) return apiError(hasil.alasan, 'VERIFIKASI_TIDAK_SAHIH', 403);

  try {
    const r = await catatVerifikasi({
      proposal: { ...p, __tahap: hasil.tahap, __statusTujuan: hasil.statusTujuan },
      keputusan: d.keputusan,
      catatan: d.catatan,
      userId: c.userId,
    });

    // Efek samping — isi pesan mengikuti keputusan & tahap (Admin -> Kaprodi -> Review).
    const ketua = await ketuaProposal(p.id);
    const namaTahap = hasil.tahap === 'KAPRODI' ? 'Kaprodi' : 'Admin LPPM';
    let pesan;
    if (d.keputusan === KEPUTUSAN.SETUJUI) {
      if (hasil.tahap === 'ADMIN') {
        pesan = PESAN.verifikasiAdminSetuju(p.judul);
        const kaprodis = await kaprodiProdi(p.programStudiId);
        await beritahu(kaprodis, PESAN.verifikasiAdminSetuju(p.judul));
      } else {
        pesan = PESAN.masukReview(p.judul);
        const admins = await penggunaRole('ADMIN');
        await beritahu(admins, PESAN.masukReview(p.judul));
      }
    } else if (d.keputusan === KEPUTUSAN.REVISI) {
      pesan = PESAN.verifikasiRevisi(p.judul, namaTahap);
    } else {
      pesan = PESAN.verifikasiTolak(p.judul, namaTahap);
    }
    await beritahu(ketua, pesan);
    await catat({
      proposalId: p.id, userId: c.userId, aksi: AKSI.VERIFIKASI,
      keterangan: `Tahap ${hasil.tahap}: ${d.keputusan}${d.catatan ? ` — ${d.catatan}` : ''} (status ${r.proposal.status}).`,
    });

    return apiSuccess({
      verifikasi: r.verifikasi,
      proposal: r.proposal,
      tahap: hasil.tahap,
      message: `Verifikasi tahap ${hasil.tahap} dicatat (${d.keputusan}). Proposal kini berstatus ${r.proposal.status}.`,
    });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Verifikasi' });
  }
}

// Riwayat verifikasi — hanya ADMIN & KAPRODI yang boleh melihat keputusan.
export async function GET(req, { params }) {
  const c = ctx(req);
  if (!c.userId) return apiError('Sesi tidak ditemukan.', 'UNAUTHENTICATED', 401);
  if (!c.hasRole('ADMIN') && !c.hasRole('KAPRODI')) {
    return apiError('Riwayat verifikasi hanya untuk ADMIN dan KAPRODI.', 'FORBIDDEN', 403);
  }

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, programStudiId: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  if (!c.hasRole('ADMIN')) {
    const saya = await prisma.users.findUnique({
      where: { id: c.userId },
      select: { programStudiId: true },
    });
    if (!saya?.programStudiId || p.programStudiId !== saya.programStudiId) {
      return apiError('Tidak berwenang melihat riwayat verifikasi program studi lain.', 'FORBIDDEN', 403);
    }
  }

  const daftar = await prisma.verifications.findMany({
    where: { proposalId: params.id },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true, tahap: true, keputusan: true, catatan: true, createdAt: true,
      verifikator: { select: { nidn: true, nama: true } },
    },
  });
  return apiSuccess({ jumlah: daftar.length, riwayat: daftar });
}
