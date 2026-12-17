import { z } from "zod";

export const luaranSchema = z.object({
  proposalId: z.string().min(1, { message: "Pilih usulan kegiatan terkait." }),
  kategori: z.enum(["jurnal", "hki", "prosiding", "buku"], {
    message: "Pilih kategori luaran yang valid.",
  }),
  judul: z
    .string()
    .min(5, { message: "Judul karya/naskah minimal 5 karakter." })
    .max(500, { message: "Judul terlalu panjang." }),
  penulis: z
    .string()
    .min(3, { message: "Nama tim penulis/pencipta minimal 3 karakter." }),
  peran: z.string().min(1, { message: "Pilih peran dosen pengusul." }),
  // Field spesifik per kategori
  namaJurnal: z.string().optional(),
  akreditasiSinta: z.string().optional(),
  statusPublikasi: z.string().optional(),
  volumeEdisi: z.string().optional(),
  doi: z.string().optional(),
  jenisHki: z.string().optional(),
  noPencatatan: z.string().optional(),
  pemegangHki: z.string().optional(),
  tahunHki: z.string().optional(),
  namaKonferensi: z.string().optional(),
  tingkatProsiding: z.string().optional(),
  penyelenggara: z.string().optional(),
  isbnProsiding: z.string().optional(),
  urlProsiding: z.string().optional(),
  jenisBuku: z.string().optional(),
  isbnBuku: z.string().optional(),
  penerbitBuku: z.string().optional(),
  halamanBuku: z.string().optional(),
  // Bukti fisik / tautan publikasi (Google Drive, OJS, atau DOI)
  gdriveUrl: z
    .string()
    .url({ message: "Format tautan bukti/publikasi tidak valid (diawali https://)." })
    .refine(
      (val) => /^https?:\/\//i.test(val.trim()),
      {
        message: "Tautan harus diawali http:// atau https://.",
      }
    ),
});

export type LuaranFormValues = z.infer<typeof luaranSchema>;

