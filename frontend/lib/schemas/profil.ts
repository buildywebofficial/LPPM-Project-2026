import { z } from "zod";

export const dosenProfilSchema = z.object({
  nama: z
    .string()
    .min(3, { message: "Nama lengkap beserta gelar minimal 3 karakter." })
    .max(150, { message: "Nama terlalu panjang." }),
  nidn: z
    .string()
    .min(8, { message: "NIDN minimal 8 digit angka." })
    .max(12, { message: "NIDN maksimal 12 digit angka." })
    .regex(/^[0-9]+$/, { message: "NIDN hanya boleh memuat angka." }),
  prodi: z.string().min(2, { message: "Pilih program studi homebase." }),
  jabatan: z.string().min(2, { message: "Pilih jabatan fungsional akademik." }),
  email: z
    .string()
    .email({ message: "Format email tidak valid." })
    .refine((val) => val.includes("@"), {
      message: "Gunakan email institusi resmi.",
    }),
  noHp: z
    .string()
    .min(10, { message: "Nomor WhatsApp/HP minimal 10 digit." })
    .max(16, { message: "Nomor HP maksimal 16 digit." }),
  avatar: z.string().nullable().optional(),
});

export type DosenProfilFormValues = z.infer<typeof dosenProfilSchema>;

export const kaprodiProfilSchema = dosenProfilSchema;
export type KaprodiProfilFormValues = DosenProfilFormValues;

export const reviewerProfilSchema = dosenProfilSchema;
export type ReviewerProfilFormValues = DosenProfilFormValues;

export const adminProfilSchema = z.object({
  nama: z
    .string()
    .min(3, { message: "Nama lengkap beserta gelar minimal 3 karakter." })
    .max(150, { message: "Nama terlalu panjang." }),
  nip: z
    .string()
    .min(8, { message: "NIP/NIDN minimal 8 digit angka." })
    .max(18, { message: "NIP/NIDN maksimal 18 digit angka." })
    .regex(/^[0-9]+$/, { message: "Hanya boleh memuat angka." }),
  unit: z.string().min(2, { message: "Unit kerja wajib diisi." }),
  jabatan: z.string().min(2, { message: "Jabatan operasional wajib diisi." }),
  email: z
    .string()
    .email({ message: "Format email tidak valid." })
    .refine((val) => val.includes("@"), {
      message: "Gunakan email institusi resmi.",
    }),
  noHp: z
    .string()
    .min(10, { message: "Nomor WhatsApp/HP minimal 10 digit." })
    .max(16, { message: "Nomor HP maksimal 16 digit." }),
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



