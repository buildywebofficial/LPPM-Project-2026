// src/lib/slug.js — generator slug URL yang bersih & unik untuk berita publik.
import { prisma } from '@/lib/prisma';

export function slugifyJudul(judul) {
  const dasar = String(judul || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return dasar || 'berita-lppm';
}

export async function buatSlugBeritaUnik(judul, excludeId = null) {
  const dasar = slugifyJudul(judul);
  let kandidat = dasar;
  let n = 2;
  while (true) {
    const ada = await prisma.berita.findFirst({
      where: {
        slug: kandidat,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!ada) return kandidat;
    kandidat = `${dasar}-${n++}`;
  }
}
