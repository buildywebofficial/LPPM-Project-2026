// GET /api/auth/avatar/[file] — sajikan berkas foto profil pengguna
export const dynamic = 'force-dynamic';
import { readFile } from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';

const SAFE_FILE = /^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/;
const MIME = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export async function GET(_req, { params }) {
  const file = String(params?.file ?? '');
  if (!SAFE_FILE.test(file)) {
    return NextResponse.json({ status: 'error', detail: 'Nama berkas tidak valid.' }, { status: 400 });
  }

  const ext = file.split('.').pop().toLowerCase();
  const fullPath = path.join(process.cwd(), 'storage', 'avatars', file);
  try {
    const buf = await readFile(fullPath);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return NextResponse.json({ status: 'error', detail: 'Foto profil tidak ditemukan.' }, { status: 404 });
  }
}
