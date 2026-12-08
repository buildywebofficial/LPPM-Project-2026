// DELETE /api/admin/dokumen-publik/[id]
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { fromPrisma } from '@/lib/validate';

export async function DELETE(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  try {
    await prisma.dokumenPublik.delete({ where: { id: params.id } });
    return apiSuccess({ terhapus: true, message: 'Dokumen dihapus.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'DokumenPublik' });
  }
}
