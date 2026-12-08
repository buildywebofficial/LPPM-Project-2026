export type DocumentCategory =
  | "Panduan"
  | "Templat"
  | "Pelaporan"
  | "Formulir"
  | "Regulasi";

export interface OfficialDocument {
  id: string;
  nama: string;
  meta: string;
  kategori: DocumentCategory;
  tahun: string;
  format: "PDF" | "DOCX";
  file: string;
}

export const OFFICIAL_DOCUMENTS: OfficialDocument[] = [
  {
    id: "DOC-001",
    nama: "Buku Panduan Penelitian dan Pengabdian LPPM Edisi XI Tahun 2026",
    meta: "Pedoman operasional standar seluruh skema hibah riset dan pengabdian internal",
    kategori: "Panduan",
    tahun: "2026",
    format: "PDF",
    file: "Buku_Panduan_LPPM_2026.pdf",
  },
  {
    id: "DOC-002",
    nama: "Panduan Penyusunan Proposal Penelitian & Pengabdian 2026",
    meta: "Petunjuk teknis pengisian borang usulan, batasan anggaran, dan luaran wajib",
    kategori: "Panduan",
    tahun: "2026",
    format: "PDF",
    file: "Panduan_Proposal_2026.pdf",
  },
  {
    id: "DOC-003",
    nama: "Template Format Usulan Proposal Penelitian 2026",
    meta: "Struktur bab, sistematika penulisan, format rincian anggaran biaya (RAB) riset",
    kategori: "Templat",
    tahun: "2026",
    format: "DOCX",
    file: "Template_Proposal_Penelitian_2026.docx",
  },
  {
    id: "DOC-004",
    nama: "Template Format Usulan Pengabdian kepada Masyarakat (PkM) 2026",
    meta: "Dilengkapi formulir kesediaan mitra sasaran dan surat pernyataan bebas intervensi",
    kategori: "Templat",
    tahun: "2026",
    format: "DOCX",
    file: "Template_Proposal_Pengabdian_2026.docx",
  },
  {
    id: "DOC-005",
    nama: "Format Laporan Kemajuan 50% dan Catatan Harian (Logbook)",
    meta: "Format baku pertanggungjawaban monev tengah periode hibah internal",
    kategori: "Pelaporan",
    tahun: "2026",
    format: "DOCX",
    file: "Format_Laporan_Kemajuan_Logbook.docx",
  },
  {
    id: "DOC-006",
    nama: "Templat Laporan Kemajuan & Laporan Akhir Kegiatan Hibah",
    meta: "Borang rekapitulasi penggunaan anggaran dan bukti capaian luaran",
    kategori: "Pelaporan",
    tahun: "2026",
    format: "DOCX",
    file: "Templat_Laporan_LPPM.docx",
  },
  {
    id: "DOC-007",
    nama: "Format Laporan Akhir 100% dan Pernyataan Luaran Wajib",
    meta: "Format naskah laporan lengkap, luaran publikasi, dan sertifikat HKI final",
    kategori: "Pelaporan",
    tahun: "2026",
    format: "DOCX",
    file: "Format_Laporan_Akhir_Luaran.docx",
  },
  {
    id: "DOC-008",
    nama: "Formulir Pencatatan Luaran Publikasi, Prosiding & Sertifikat HKI",
    meta: "Form inventarisasi artikel terbit, prosiding nasional/internasional, dan surat pencatatan ciptaan",
    kategori: "Formulir",
    tahun: "2026",
    format: "PDF",
    file: "Formulir_Luaran_Publikasi.pdf",
  },
  {
    id: "DOC-009",
    nama: "Pedoman Penilaian & Rubrik Evaluasi Reviewer Internal",
    meta: "Kriteria bobot scoring double-blind review untuk proposal dan laporan kemajuan",
    kategori: "Panduan",
    tahun: "2026",
    format: "PDF",
    file: "Pedoman_Penilaian_Reviewer_2026.pdf",
  },
  {
    id: "DOC-010",
    nama: "Standar Biaya Masukan (SBM) Hibah Internal 2026",
    meta: "Ketetapan Resmi Ketua STIKOM mengenai pagu honorarium, belanja bahan, dan operasional riset",
    kategori: "Regulasi",
    tahun: "2026",
    format: "PDF",
    file: "SK_SBM_Hibah_Internal_2026.pdf",
  },
];

