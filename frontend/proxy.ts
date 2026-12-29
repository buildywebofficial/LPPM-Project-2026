// middleware.ts — proteksi sisi server untuk halaman dashboard.
// Tanpa cookie lppm_token yang valid, semua rute /admin, /ketua, /kaprodi,
// /prodi, /reviewer, /dosen di-redirect ke /login (307).
// Role dicek dari payload JWT (decode tanpa verifikasi — ini hanya untuk routing;
// setiap API tetap diverifikasi penuh di backend).
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const COOKIE = "lppm_token";

// prefix halaman -> role yang diizinkan membukanya
const RULES: Array<[RegExp, string[]]> = [
  [/^\/admin(\/|$)/, ["ADMIN"]],
  [/^\/ketua(\/|$)/, ["KETUA_STIKOM", "KETUA_LPPM", "ADMIN"]],
  [/^\/kaprodi(\/|$)/, ["KAPRODI", "PRODI"]],
  [/^\/prodi(\/|$)/, ["PRODI", "KAPRODI"]],
  [/^\/reviewer(\/|$)/, ["REVIEWER"]],
  [/^\/dosen(\/|$)/, ["DOSEN"]],
];

// dashboard default per role (untuk redirect bila role tidak sesuai prefix)
const HOME: Record<string, string> = {
  ADMIN: "/admin",
  KETUA_STIKOM: "/ketua",
  KETUA_LPPM: "/ketua",
  KAPRODI: "/kaprodi",
  PRODI: "/kaprodi",
  REVIEWER: "/reviewer",
  DOSEN: "/dosen",
};

function decodeRoles(token: string): string[] {
  try {
    const part = token.split(".")[1];
    if (!part) return [];
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const data = JSON.parse(atob(b64));
    return Array.isArray(data.roles) ? data.roles : [];
  } catch {
    return [];
  }
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const rule = RULES.find(([re]) => re.test(pathname));
  if (!rule) return NextResponse.next();

  const token = req.cookies.get(COOKIE)?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?dari=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url, 307);
  }

  const roles = decodeRoles(token);
  if (roles.length === 0) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?dari=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url, 307);
  }

  if (!roles.some((r) => rule[1].includes(r))) {
    // Role tidak cocok dengan halaman ini -> lempar ke dashboardnya sendiri.
    const home = HOME[roles.find((r) => HOME[r]) ?? ""] ?? "/login";
    const url = req.nextUrl.clone();
    url.pathname = home;
    url.search = "";
    return NextResponse.redirect(url, 307);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/ketua/:path*",
    "/kaprodi/:path*",
    "/prodi/:path*",
    "/reviewer/:path*",
    "/dosen/:path*",
  ],
};
