import { z } from "zod";

const noHpField = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || (val.length >= 8 && val.length <= 25 && /^[0-9+\-\s()]+$/.test(val)),
    { message: "Nomor WhatsApp/HP harus 8–25 karakter (angka/+/spasi/-)." }
  );

export const dosenProfilSchema = z.object({
  // Field terkunci (read-only dari master kepegawaian) tidak boleh memblokir submit.
  nama: z.string().optional(),
  nidn: z.string().optional(),
  prodi: z.string().optional(),
  jabatan: z.string().optional(),
  email: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || z.string().email().safeParse(val).success,
      { message: "Format email tidak valid." }
    ),
  noHp: noHpField,
  avatar: z.string().nullable().optional(),
});

export type DosenProfilFormValues = z.infer<typeof dosenProfilSchema>;

export const kaprodiProfilSchema = dosenProfilSchema;
export type KaprodiProfilFormValues = DosenProfilFormValues;

export const reviewerProfilSchema = dosenProfilSchema;
export type ReviewerProfilFormValues = DosenProfilFormValues;

export const adminProfilSchema = z.object({
  nama: z.string().optional(),
  nip: z.string().optional(),
  unit: z.string().optional(),
  jabatan: z.string().optional(),
  email: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || z.string().email().safeParse(val).success,
      { message: "Format email tidak valid." }
    ),
  noHp: noHpField,
  avatar: z.string().nullable().optional(),
});

export type AdminProfilFormValues = z.infer<typeof adminProfilSchema>;

export const ketuaProfilSchema = dosenProfilSchema;
export type KetuaProfilFormValues = DosenProfilFormValues;

export const gantiPasswordSchema = z
  .object({
    passwordLama: z.string().min(1, { message: "Password saat ini wajib diisi." }),
    passwordBaru: z
      .string()
      .min(8, { message: "Password baru minimal 8 karakter." })
      .regex(/[A-Z]/, { message: "Harus memuat minimal 1 huruf kapital." })
      .regex(/[0-9]/, { message: "Harus memuat minimal 1 angka." }),
    konfirmasiPassword: z.string().min(1, { message: "Konfirmasi password wajib diisi." }),
  })
  .refine((data) => data.passwordBaru === data.konfirmasiPassword, {
    message: "Konfirmasi password baru tidak cocok.",
    path: ["konfirmasiPassword"],
  });

export type GantiPasswordFormValues = z.infer<typeof gantiPasswordSchema>;
