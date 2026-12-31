import { z } from "zod";

export const memberSchema = z.object({
  id: z.string(),
  nidn: z.string().min(1, "NIDN dosen anggota wajib diisi"),
  name: z.string().min(1, "Nama lengkap dosen anggota wajib diisi"),
});

export const studentMemberSchema = z.object({
  id: z.string(),
  nim: z.string().min(1, "NIM mahasiswa wajib diisi"),
  name: z.string().min(1, "Nama lengkap mahasiswa wajib diisi"),
  prodi: z.string().optional(),
});

export const proposalSubmissionSchema = z.object({
  kategori: z.enum(["penelitian", "pengabdian", "kkn"]),
  judul_proposal: z
    .string()
    .min(10, "Judul usulan proposal minimal 10 karakter")
    .max(300, "Judul usulan proposal maksimal 300 karakter"),
  abstrak: z
    .string()
    .trim()
    .min(20, "Abstrak / ringkasan usulan minimal 20 karakter")
    .max(5000, "Abstrak maksimal 5000 karakter"),
  jenis_pendanaan: z.string().min(1, "Pilih jenis pendanaan"),
  members: z.array(memberSchema),
  student_members: z.array(studentMemberSchema),
  drive_link: z
    .string()
    .min(1, "Tautan berkas Google Drive proposal wajib diisi")
    .url("Format tautan harus berupa URL yang valid (diawali https://)")
    .refine(
      (url) => url.includes("drive.google.com"),
      "Tautan harus mengarah ke dokumen Google Drive (drive.google.com)"
    ),
  total_rab: z
    .string()
    .min(1, "Total usulan anggaran biaya wajib diisi")
    .refine((val) => {
      const trimmed = val.trim();
      if (trimmed.startsWith("-")) return false;
      const num = Number(trimmed.replace(/[^\d.-]/g, ""));
      return Number.isFinite(num) && num > 0;
    }, "Total usulan anggaran harus berupa angka positif lebih dari Rp 0"),
  tgl_mulai: z.string().min(1, "Tanggal mulai pelaksanaan wajib diisi"),
  tgl_selesai: z.string().min(1, "Tanggal selesai pelaksanaan wajib diisi"),
  target_luaran: z.string().min(1, "Pilih target luaran wajib"),
  nama_jurnal_target: z
    .string()
    .min(3, "Rencana nama jurnal sasaran minimal 3 karakter"),
}).refine(
  (data) => {
    if (!data.tgl_mulai || !data.tgl_selesai) return true;
    return data.tgl_selesai >= data.tgl_mulai;
  },
  {
    message: "Tanggal selesai tidak boleh mendahului tanggal mulai",
    path: ["tgl_selesai"],
  }
);

export type ProposalSubmissionFormData = z.infer<
  typeof proposalSubmissionSchema
>;
