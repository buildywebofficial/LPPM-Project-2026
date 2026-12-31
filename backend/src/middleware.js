// src/middleware.js — verifikasi JWT + guard role per prefix rute.
// Berjalan di Edge runtime: jose (bukan jsonwebtoken) karena bcrypt/native tidak tersedia.
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE_NAME = 'lppm_token';

// ✅ Preflight CORS — gaya STYLE-DOSEN-SERVERLESS §6 (OPTIONS wajib, balas 204).
//    Ditulis inline karena Edge runtime tidak bisa mengimpor src/lib/api.js.
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Batas ukuran body permintaan (byte). Mencegah payload raksasa memaksa
// engine validasi menghabiskan memori (lihat GHSA-mrhx-c7xc-m3w5 pada zod,
// dan advisory payload Server Action tak terbatas pada Next.js).
// 1 MB lebih dari cukup: request body kita hanya JSON metadata proposal.
const MAX_BODY_BYTES = 1024 * 1024;
// Upload avatar base64 (maks 2 MB raw ≈ 2.67 MB JSON) diizinkan khusus PATCH /api/auth/me.
const MAX_AVATAR_BODY_BYTES = 4 * 1024 * 1024;

// Rute yang tidak butuh sesi.
const PUBLIC_EXACT = new Set([
  '/', '/login', '/403',
  '/api/auth/login', '/api/auth/logout',
]);
const PUBLIC_PREFIX = [
  '/api/publikasi','/api/public', '/api/publik', '/berita', '/galeri', '/dokumen-publik'];

// Aturan role per prefix — urutan penting: yang paling spesifik dulu.
const ROLE_RULES = [
  // Konfigurasi field formulir = metadata yang dibutuhkan pengusul saat
  // mengirim proposal (wajib diisi per jenis). Bukan data pribadi.
  { prefix: '/api/admin/form-field', roles: ['ADMIN', 'DOSEN', 'KAPRODI', 'PRODI', 'KETUA_STIKOM', 'KETUA_LPPM', 'REVIEWER'] },
  { prefix: '/api/admin/rekap',      roles: ['ADMIN', 'KETUA_STIKOM', 'KETUA_LPPM'] },
  { prefix: '/api/admin',      roles: ['ADMIN'] },
  { prefix: '/api/ketua',      roles: ['KETUA_STIKOM', 'KETUA_LPPM'] },
  { prefix: '/api/kaprodi',    roles: ['KAPRODI', 'PRODI'] },
  { prefix: '/api/prodi',      roles: ['PRODI'] },
  { prefix: '/api/reviewer',   roles: ['REVIEWER'] },
  { prefix: '/api/verifikasi', roles: ['KAPRODI', 'ADMIN'] },
  { prefix: '/api/proposal',   roles: ['DOSEN', 'KAPRODI', 'ADMIN', 'KETUA_STIKOM', 'KETUA_LPPM', 'PRODI', 'REVIEWER'] },
  { prefix: '/api/akun',       roles: ['ADMIN'] },
];

function isPublic(pathname) {
  if (PUBLIC_EXACT.has(pathname)) return true;
  return PUBLIC_PREFIX.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  // Preflight dijawab sebelum cek sesi: OPTIONS tidak pernah membawa cookie,
  // jadi menolaknya dengan 401 akan mematikan semua permintaan lintas origin.
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  // Tolak permintaan dengan body melebihi batas SEBELUM body dibaca/diparse.
  // Dijalankan paling awal supaya payload besar tidak sempat mengonsumsi memori.
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const cl = req.headers.get('content-length');
    const encoding = req.headers.get('content-encoding');
    const maxBytes =
      pathname === '/api/auth/me' && req.method === 'PATCH'
        ? MAX_AVATAR_BODY_BYTES
        : MAX_BODY_BYTES;
    if (cl !== null && Number(cl) > maxBytes) {
      return deny(req, 413, 'PAYLOAD_TOO_LARGE',
        `Ukuran permintaan melebihi batas ${Math.floor(maxBytes / 1024)} KB.`);
    }
    // Body terkompresi: Content-Length mentah tidak mewakili ukuran asli.
    // Transfer-Encoding chunked tanpa Content-Length juga harus dibatasi.
    if (encoding && encoding !== 'identity') {
      return deny(req, 413, 'PAYLOAD_TOO_LARGE', 'Kompresi body tidak didukung.');
    }
    if (cl === null && (req.headers.get('transfer-encoding') || '').includes('chunked')) {
      return deny(req, 413, 'PAYLOAD_TOO_LARGE',
        'Permintaan tanpa Content-Length tidak diizinkan.');
    }
  }

  if (isPublic(pathname)) return NextResponse.next();

  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return deny(req, 401, 'UNAUTHENTICATED', 'Belum login');

  let payload;
  try {
    ({ payload } = await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET)));
  } catch {
    // Token kedaluwarsa / rusak / signature salah -> buang cookie agar browser bersih.
    const res = deny(req, 401, 'SESSION_INVALID', 'Sesi kedaluwarsa, silakan login ulang');
    res.cookies.delete(COOKIE_NAME);
    return res;
  }

  const roles = payload.roles || [];
  const rule = ROLE_RULES.find((r) => pathname.startsWith(r.prefix));
  if (rule && !roles.some((r) => rule.roles.includes(r))) {
    return deny(req, 403, 'FORBIDDEN', `Rute ini khusus role: ${rule.roles.join(', ')}`);
  }

  // Sisipkan identitas ke header agar handler tidak perlu decode JWT lagi.
  const headers = new Headers(req.headers);
  headers.set('x-user-id', payload.sub);
  headers.set('x-user-nidn', payload.nidn);
  headers.set('x-user-roles', roles.join(','));

  return NextResponse.next({ request: { headers } });
}

function deny(req, status, code, message) {
  if (req.nextUrl.pathname.startsWith('/api/')) {
    // Kontrak RFC 7807 — sama dengan src/lib/api.js#apiError (Edge runtime
    // tidak mengimpor modul aplikasi, jadi formatnya ditulis ulang di sini).
    return NextResponse.json(
      { type: `https://httpstatuses.com/${status}`, title: code, status, detail: message },
      { status, headers: CORS_HEADERS }
    );
  }
  // Untuk halaman non-API: arahkan ke /login dengan pemicu kembali.
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.searchParams.set('next', req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  // Abaikan aset statis, supaya middleware tidak menghambat muat gambar/CSS/JS.
  matcher: ['/((?!_next/static|_next/image|favicon\.ico|.*\.(?:png|jpg|jpeg|svg|webp|css|js)$).*)'],
};
