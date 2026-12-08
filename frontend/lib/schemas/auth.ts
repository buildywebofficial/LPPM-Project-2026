import { z } from "zod";

export const loginSchema = z.object({
  nidn: z
    .string()
    .min(1, "NIDN wajib diisi")
    .regex(/^\d+$/, "NIDN hanya boleh berisi angka")
    .min(10, "NIDN minimal 10 digit"),
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi")
    .min(6, "Kata sandi minimal 6 karakter"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

