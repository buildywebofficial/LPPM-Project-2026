// src/lib/api.js — pembungkus respons API supaya format JSON seragam.
// Mengikuti kontrak IETF RFC 7807 (Problem Details for HTTP APIs):
//   sukses -> { status:'success', data, meta }
//   gagal  -> { type, title, status, detail, errors }
// title memakai SCREAMING_SNAKE_CASE (mis. VALIDATION, NOT_FOUND).
// DILARANG mengembalikan 200 OK ketika terjadi kesalahan.
import { NextResponse } from 'next/server';

// ✅ Header CORS (gaya STYLE-DOSEN-SERVERLESS §3). Preflight OPTIONS
//    dijawab 204 oleh middleware; header ini dilekatkan ke setiap respons
//    API supaya origin lain boleh membaca hasilnya.
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// 1. Respons sukses. 200 bawaan; pakai 201 untuk pembuatan entitas baru.
export function apiSuccess(data = {}, meta, status = 200) {
  return NextResponse.json({ status: 'success', data, meta }, { status, headers: corsHeaders });
}

// 2. Respons gagal RFC 7807.
//    - type   : URI penanda jenis kesalahan (https://httpstatuses.com/<status>)
//    - title  : kode ringkas SCREAMING_SNAKE_CASE
//    - status : harus sama dengan status header HTTP
//    - detail : penjelasan ramah dibaca manusia
//    - errors : rincian per-kolom dari Zod (fieldErrors)
export function apiError(detail, code = 'BAD_REQUEST', status = 400, errors) {
  return NextResponse.json(
    { type: `https://httpstatuses.com/${status}`, title: code, status, detail, errors },
    { status, headers: corsHeaders }
  );
}

// Ambil payload sesi dari header yang disisipkan middleware.
export function ctx(req) {
  const roles = (req.headers.get('x-user-roles') || '').split(',').filter(Boolean);
  return {
    userId: req.headers.get('x-user-id') || null,
    nidn: req.headers.get('x-user-nidn') || null,
    roles,
    // helper guard role di level handler (defense-in-depth di samping middleware)
    hasRole: (r) => roles.includes(r),
  };
}
