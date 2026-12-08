// DELETE /api/proposal/[id]/anggota/[userId] — keluarkan anggota dari tim
import { prisma } from '@/lib/prisma';
import { anggotaService } from '@/modules/proposal/service';
import { apiSuccess, apiError, ctx } from '@/lib/api';

export async function DELETE(req, { params }) {
  const c = ctx(req);

  const p = await prisma.proposals.findUnique({
    where: { id: params.id },
    select: { id: true, dosenId: true, status: true },
  });
  if (!p) return apiError('Proposal tidak ditemukan.', 'NOT_FOUND', 404);
  if (p.dosenId !== c.userId && !c.hasRole('ADMIN')) {
    return apiError('Hanya ketua pengusul yang boleh mengatur anggota tim.', 'FORBIDDEN', 403);
  }

  const r = await anggotaService.hapus({
    proposalId: params.id, userId: params.userId, proposal: p,
  });
  if (!r.boleh) {
    const st = r.code === 'NOT_FOUND' ? 404
      : r.code === 'PROPOSAL_TERKUNCI' ? 409 : 400;
    return apiError(r.alasan, r.code, None);
  }
  return apiSuccess({ message: 'Anggota dikeluarkan dari tim.' });
}
