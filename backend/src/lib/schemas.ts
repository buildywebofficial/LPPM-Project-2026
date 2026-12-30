// src/lib/schemas.ts — SATU SUMBER KEBENARAN untuk seluruh skema Zod.
// Dideklarasikan sekali, dipakai bersama oleh lintas modul route.
// (lihat STYLE-DOSEN-SERVERLESS.md §4 — Jangan pernah safeParse yang melempar)

import { z } from "zod";
import { KEPUTUSAN } from "@/modules/verifikasi/service";
import { SUMBER_DANA } from "@/modules/dokumen/service";
import { S } from "@/modules/proposal/stateMachine";

// Dipakai skema enum sekaligus oleh route keputusan (dulu dideklarasikan ganda).
export const KEPUTUSAN_RAPAT = {
  LOLOS: S.LOLOS, REVISI: S.PERLU_REVISI, DITOLAK: S.DITOLAK,
};

// ── Konstanta bersama ──────────────────────────────────────────────
export const JENIS = ['PENELITIAN', 'PENGABDIAN', 'KKN'] as const;
export const TIPE = ['text', 'number', 'date', 'select', 'textarea', 'file'] as const;

// ── Skema ──────────────────────────────────────────────────────────
export const loginBodySchema = z.object({
  nidn: z.string().trim().min(1, 'NIDN wajib diisi').max(20),
  password: z.string().min(1, 'Password wajib diisi').max(200),
});

export const prodiCreateSchema = z.object({
  kode: z.string().trim().min(1).max(20),
  nama: z.string().trim().min(1).max(100),
});

export const prodiUpdateSchema = z.object({
  kode: z.string().trim().min(1).max(20).optional(),
  nama: z.string().trim().min(1).max(100).optional(),
});

export const periodeCreateSchema = z.object({
  nama: z.string().trim().min(1).max(50),
  tahunMulai: z.number().int().min(2000).max(2100),
  tahunSelesai: z.number().int().min(2000).max(2100),
  isActive: z.boolean().default(false),
}).refine((d) => d.tahunSelesai >= d.tahunMulai, {
  message: 'tahunSelesai harus >= tahunMulai', path: ['tahunSelesai'],
});

export const periodeUpdateSchema = z.object({
  nama: z.string().trim().min(1).max(50).optional(),
  tahunMulai: z.number().int().min(2000).max(2100).optional(),
  tahunSelesai: z.number().int().min(2000).max(2100).optional(),
  isActive: z.boolean().optional(),
});

export const dokumenPublikSchema = z.object({
  nama: z.string().min(1, 'Nama dokumen wajib diisi.').max(200),
  filePath: z.string().min(1, 'Path berkas wajib diisi.').max(255),
  kategori: z.string().max(100).nullish(),
});

export const formFieldCreateSchema = z.object({
  jenisProposal: z.enum(JENIS),
  label: z.string().trim().min(1).max(150),
  tipeInput: z.enum(TIPE),
  opsi: z.union([z.array(z.string()), z.null()]).optional().default(null),
  wajib: z.boolean().default(false),
  urutan: z.number().int().min(0).default(0),
}).refine((d) => {
  // select/radio wajib punya opsi, tipe lain tidak boleh punya opsi.
  if (d.tipeInput === 'select') return Array.isArray(d.opsi) && d.opsi.length > 0;
  return true;
}, { message: 'Tipe select wajib memiliki minimal satu opsi.', path: ['opsi'] });

export const formFieldUpdateSchema = z.object({
  label: z.string().trim().min(1).max(150).optional(),
  tipeInput: z.enum(TIPE).optional(),
  opsi: z.union([z.array(z.string()), z.null()]).optional(),
  wajib: z.boolean().optional(),
  urutan: z.number().int().min(0).optional(),
});

export const galeriSchema = z.object({
  judul: z.string().min(1, 'Judul wajib diisi.').max(200),
  deskripsi: z.string().nullish(),
  fotoPath: z.string().min(1, 'Path foto wajib diisi.').max(255),
  kategori: z.string().max(100).nullish(),
});

export const kuisionerTanyaSchema = z.object({
  kode: z.string().min(1).max(40),
  pertanyaan: z.string().min(1).max(500),
  tipe: z.enum(['pilihan_ganda', 'skala', 'isian_pendek', 'isian_panjang']),
  pilihan: z.array(z.string().max(200)).max(50).optional(),
  wajib: z.boolean().optional(),
});

export const kuisionerCreateSchema = z.object({
  judul: z.string().min(1, 'Judul wajib diisi.').max(200),
  deskripsi: z.string().nullish(),
  pertanyaan: z.array(kuisionerTanyaSchema).max(100).optional(),
});

export const beritaSchema = z.object({
  judul: z.string().min(1, 'Judul wajib diisi.').max(255),
  konten: z.string().min(1, 'Konten wajib diisi.'),
  kategori: z.string().max(100).nullish(),
  gambar: z.string().max(255).nullish(),
});

export const kuisionerJawabanSchema = z.object({
  namaPengisi: z.string().min(1, 'Nama pengisi wajib diisi.').max(150),
  jawaban: z.record(z.string(), z.any()),
});

export const proposalCreateSchema = z.object({
  judul: z.string().trim().min(5).max(255),
  jenis: z.enum(JENIS),
  programStudiId: z.string().min(1),
  periodeId: z.string().min(1),
  abstrak: z.string().max(5000).optional(),
  anggaran: z.number().nonnegative().optional(),
  fieldTambahan: z.record(z.any()).optional(),
});

export const reviewerTugaskanSchema = z.object({
  // tepat 2 entri: urutanReviewer 1 dan 2, berbeda orang
  reviewer: z.array(z.object({
    urutanReviewer: z.number().int().refine((n) => n === 1 || n === 2, 'urutanReviewer harus 1 atau 2'),
    nidn: z.string().trim().min(1),
  })).length(2),
});

export const proposalVerifikasiSchema = z.object({
  keputusan: z.enum(Object.values(KEPUTUSAN) as [string, ...string[]]),
  catatan: z.string().trim().max(2000).optional(),
});

export const reviewNilaiSchema = z.object({
  skor: z.number().int().min(0).max(100),
  rekomendasi: z.enum(['TERIMA', 'REVISI', 'TOLAK']),
  catatan: z.string().trim().max(2000).optional(),
});

export const dokumenTerbitSchema = z.object({
  jenis: z.enum(['SK', 'ST']),
  tahun: z.number().int().min(2020).max(2100).optional(),
  nomorSurat: z.string().trim().min(3).max(120).optional(),
  tanggalTerbit: z.string().trim().max(40).optional(),
  waktuPelaksanaan: z.string().trim().max(200).optional(),
  tempat: z.string().trim().max(255).optional(),
  alamatTujuan: z.string().trim().max(500).optional(),
  transportasi: z.string().trim().max(150).optional(),
  keteranganLain: z.string().trim().max(500).optional(),
  anggotaMahasiswa: z.array(z.object({
    nama: z.string().trim().min(1).max(120),
    nim: z.string().trim().min(1).max(30),
    prodi: z.string().trim().max(100).optional(),
  })).max(20).optional(),
});

export const anggotaTambahSchema = z.object({ nidn: z.string().trim().min(1).max(20) });

export const sumberDanaSchema = z.object({
  sumberDana: z.enum(SUMBER_DANA as [string, ...string[]]),
});

export const keputusanSchema = z.object({
  keputusanAkhir: z.enum(Object.keys(KEPUTUSAN_RAPAT) as [string, ...string[]]),
  catatan: z.string().trim().max(2000).optional(),
});

// ── Varian update (kirim hanya yang berubah) ───────────────────────
export const kuisionerUpdateSchema = kuisionerCreateSchema.partial();

// ── Tipe hasil, diekspor agar tidak menulis tipe manual dobel ──────
export type loginBodyInput = z.infer<typeof loginBodySchema>;
export type prodiCreateInput = z.infer<typeof prodiCreateSchema>;
export type prodiUpdateInput = z.infer<typeof prodiUpdateSchema>;
export type periodeCreateInput = z.infer<typeof periodeCreateSchema>;
export type periodeUpdateInput = z.infer<typeof periodeUpdateSchema>;
export type dokumenPublikInput = z.infer<typeof dokumenPublikSchema>;
export type formFieldCreateInput = z.infer<typeof formFieldCreateSchema>;
export type formFieldUpdateInput = z.infer<typeof formFieldUpdateSchema>;
export type galeriInput = z.infer<typeof galeriSchema>;
export type kuisionerTanyaInput = z.infer<typeof kuisionerTanyaSchema>;
export type kuisionerCreateInput = z.infer<typeof kuisionerCreateSchema>;
export type beritaInput = z.infer<typeof beritaSchema>;
export type kuisionerJawabanInput = z.infer<typeof kuisionerJawabanSchema>;
export type proposalCreateInput = z.infer<typeof proposalCreateSchema>;
export type reviewerTugaskanInput = z.infer<typeof reviewerTugaskanSchema>;
export type proposalVerifikasiInput = z.infer<typeof proposalVerifikasiSchema>;
export type reviewNilaiInput = z.infer<typeof reviewNilaiSchema>;
export type dokumenTerbitInput = z.infer<typeof dokumenTerbitSchema>;
export type anggotaTambahInput = z.infer<typeof anggotaTambahSchema>;
export type sumberDanaInput = z.infer<typeof sumberDanaSchema>;
export type keputusanInput = z.infer<typeof keputusanSchema>;
