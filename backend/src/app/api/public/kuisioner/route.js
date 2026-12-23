// GET    /api/public/kuisioner         — daftar kuisioner berstatus AKTIF (tanpa login)
// POST   /api/public/kuisioner/[id]/isi — kirim jawaban (tanpa login)
//
// Publik hanya melihat kuisioner AKTIF, dan hanya yang AKTIF yang menerima
// jawaban — DRAFT belum siap, SELESAI sudah ditutup.
export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError } from '@/lib/api';
import { parseBody, fromPrisma } from '@/lib/validate';

export async function GET(req) {
  const daftar = await prisma.kuisioner.findMany({
    where: { status: 'AKTIF' },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true, judul: true, deskripsi: true, pertanyaan: true,
      updatedAt: true,
      _count: { select: { jawaban: true } },
    },
  });

  return apiSuccess({
    kuisioner: daftar.map((k) => ({
      id: k.id, judul: k.judul, deskripsi: k.deskripsi,
      pertanyaan: k.pertanyaan, updatedAt: k.updatedAt,
      jumlahPengisi: k._count.jawaban,
    })),
    jumlah: daftar.length,
  });
}
