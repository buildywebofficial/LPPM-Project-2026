import { z } from "zod";

export const revisiProposalSchema = z.object({
  responseVerifikasi: z
    .string()
    .max(2500, {
      message: "Catatan perbaikan maksimal 2500 karakter.",
    })
    .optional()
    .or(z.literal("")),
  responseR1: z
    .string()
    .max(2500, {
      message: "Tanggapan maksimal 2500 karakter.",
    })
    .optional()
    .or(z.literal("")),
  responseR2: z
    .string()
    .max(2500, {
      message: "Tanggapan maksimal 2500 karakter.",
    })
    .optional()
    .or(z.literal("")),
  driveRevision: z
    .string()
    .url({ message: "Format tautan dokumen tidak valid." })
    .refine(
      (val) =>
        val.includes("drive.google.com") ||
        val.includes("docs.google.com"),
      {
        message: "Tautan harus mengarah ke Google Drive atau Google Docs institusi.",
      }
    ),
});

export type RevisiProposalFormValues = z.infer<typeof revisiProposalSchema>;

