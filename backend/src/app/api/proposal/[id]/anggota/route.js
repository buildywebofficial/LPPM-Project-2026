// POST /api/proposal/[id]/anggota — tambah anggota tim
// DELETE melalui /api/proposal/[id]/anggota/[userId]
import { prisma } from '@/lib/prisma';
import { proposalService, anggotaService, BATAS_ANGGOTA } from '@/modules/proposal/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

import { anggotaTambahSchema } from '@/lib/schemas';
export async function GET(req, { params }) {
  const anggota = await anggotaService.daftar(params.id);
  return apiSuccess({ anggota, total: anggota.length, batas: BATAS_ANGGOTA });
}

export async function POST(req, { params }) {
  const c = ctx(req);
  const rawBody = await req.json().catch(() => null);
  const isOptional = rawBody?.optional === true;
  const v = parseBody(anggotaTambahSchema, rawBody);
  if (!v.ok) return v.res;

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, dosenId: true, status: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);

  // Hanya ketua pengusul yang boleh mengatur anggota timnya.
  if (p.dosenId !== c.userId && !c.hasRole('ADMIN')) {
    return apiError('Hanya ketua pengusul yang boleh mengatur anggota tim.', 'FORBIDDEN', 403);
  }

  const r = await anggotaService.tambah({ proposalId: params.id, proposal: p, nidn: v.data.nidn });
  if (!r.boleh) {
    // Jika optional=true (mis. anggota mahasiswa dengan NIM non-akun saat submit form),
    // kembalikan 200 skipped agar tidak menimbulkan 404 di browser (data tetap tersimpan di fieldTambahan.anggotaTim).
    if (isOptional && r.code === 'NOT_FOUND') {
      return apiSuccess({ skipped: true, reason: 'Anggota non-akun (mahasiswa) tersimpan di metadata tim.' });
    }
    // 409 = bentrok dengan keadaan data sekarang (duplikat, kuota penuh,
    // proposal terkunci); 404 = rujukan tidak ada; 400 = input tidak sah.
    const st = r.code === 'NOT_FOUND' ? 404
      : ['CONFLICT', 'LIMIT', 'PROPOSAL_TERKUNCI'].includes(r.code) ? 409
      : 400;
    return apiError(r.alasan, r.code, st);
  }
  try {
    return apiSuccess({
      anggota: r.anggota,
      daftar: await anggotaService.daftar(params.id),
      sisaKuota: r.sisaKuota,
      batas: BATAS_ANGGOTA,
    }, undefined, 201);
  } catch (e) { return fromPrisma(e, { sumber: 'Anggota' }); }
}
