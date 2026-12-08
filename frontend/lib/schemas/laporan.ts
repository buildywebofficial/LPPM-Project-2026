import { z } from "zod";

export const laporanKemajuanSchema = z.object({
  laporanDriveLink: z
    .string()
    .url({ message: "Format tautan Google Drive tidak valid." })
    .refine(
      (val) =>
        val.includes("drive.google.com") ||
        val.includes("docs.google.com"),
      {
        message: "Tautan harus mengarah ke Google Drive institusi.",
      }
    ),
  catatanKemajuan: z
    .string()
    .min(10, { message: "Ringkasan capaian minimal 10 karakter." })
    .max(2500, { message: "Ringkasan capaian maksimal 2500 karakter." }),
});

export const laporanAkhirSchema = z.object({
  laporanAkhirDriveLink: z
    .string()
    .url({ message: "Format tautan Google Drive tidak valid." })
    .refine(
      (val) =>
        val.includes("drive.google.com") ||
        val.includes("docs.google.com"),
      {
        message: "Tautan harus mengarah ke Google Drive institusi.",
      }
    ),
  catatanAkhir: z
    .string()
    .min(10, { message: "Ringkasan realisasi luaran minimal 10 karakter." })
    .max(2500, { message: "Ringkasan realisasi luaran maksimal 2500 karakter." }),
});

export type LaporanKemajuanFormValues = z.infer<typeof laporanKemajuanSchema>;
export type LaporanAkhirFormValues = z.infer<typeof laporanAkhirSchema>;

