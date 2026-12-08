// POST /api/auth/logout — hapus cookie sesi
import { clearAuthCookie } from '@/lib/auth';
import { apiSuccess } from '@/lib/api';

export async function POST() {
  clearAuthCookie();
  return apiSuccess({ message: 'Berhasil logout' });
}
