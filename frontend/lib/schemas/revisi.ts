import { z } from "zod";

export const revisiProposalSchema = z.object({
  responseR1: z
    .string()
    .min(10, {
      message: "Tanggapan untuk Reviewer 1 minimal 10 karakter.",
    })
    .max(2500, {
      message: "Tanggapan maksimal 2500 karakter.",
    }),
  responseR2: z
    .string()
    .min(10, {
      message: "Tanggapan untuk Reviewer 2 minimal 10 karakter.",
    })
    .max(2500, {
      message: "Tanggapan maksimal 2500 karakter.",
    }),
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

