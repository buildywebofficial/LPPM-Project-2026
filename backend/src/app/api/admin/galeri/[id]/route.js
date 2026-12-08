// DELETE /api/admin/galeri/[id] — hapus satu foto galeri
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, ctx } from '@/lib/api';
import { fromPrisma } from '@/lib/validate';

export async function DELETE(req, { params }) {
  const c = ctx(req);
  if (!c.hasRole('ADMIN')) return apiError('Khusus role ADMIN.', 'FORBIDDEN', 403);

  try {
    await prisma.galeri.delete({ where: { id: params.id } });
    return apiSuccess({ terhapus: true, message: 'Foto dihapus dari galeri.' });
  } catch (e) {
    return fromPrisma(e, { sumber: 'Galeri' });
  }
}
