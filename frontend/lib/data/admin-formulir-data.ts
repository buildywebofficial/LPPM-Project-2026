export type JenisProposal = 'penelitian' | 'pengabdian';

export type TipeInput = 'text' | 'textarea' | 'select' | 'number' | 'file';

export interface FormFieldConfig {
  id: string; // e.g. "ffc-001"
  jenis_proposal: JenisProposal;
  field_name: string;
  label: string;
  tipe_input: TipeInput;
  opsi?: string[];
  wajib: boolean;
  urutan: number;
  help_text?: string;
}

export const INITIAL_FORM_FIELD_CONFIGS: FormFieldConfig[] = [
  {
    id: 'ffc-001',
    jenis_proposal: 'penelitian',
    field_name: 'tingkat_tkt',
    label: 'Tingkat Kesiapan Teknologi (TKT)',
    tipe_input: 'select',
    opsi: [
      'TKT 1 - 3 (Riset Dasar / Pembuktian Konsep)',
      'TKT 4 - 6 (Riset Terapan / Validasi Laboratorium)',
      'TKT 7 - 9 (Pengembangan Komersial / Implementasi)',
    ],
    wajib: true,
    urutan: 1,
    help_text: 'Tentukan skala capaian TKT usulan sesuai matriks Kemendikbudristek.',
  },
  {
    id: 'ffc-002',
    jenis_proposal: 'penelitian',
    field_name: 'nama_mitra_industri',
    label: 'Nama Mitra Kerjasama Riset (DUDI)',
    tipe_input: 'text',
    opsi: [],
    wajib: false,
    urutan: 2,
    help_text: 'Nama perusahaan, industri, atau instansi mitra jika penelitian berkolaborasi.',
  },
  {
    id: 'ffc-003',
    jenis_proposal: 'penelitian',
    field_name: 'dana_pendamping_mitra',
    label: 'Estimasi Dana Pendamping dari Mitra (Rp)',
    tipe_input: 'number',
    opsi: [],
    wajib: false,
    urutan: 3,
    help_text: 'Nominal in-cash / in-kind pendamping (isi 0 jika tidak ada).',
  },
  {
    id: 'ffc-004',
    jenis_proposal: 'pengabdian',
    field_name: 'lokasi_desa_sasaran',
    label: 'Nama Desa / Kelurahan Sasaran Abdimas',
    tipe_input: 'text',
    opsi: [],
    wajib: true,
    urutan: 1,
    help_text: 'Tuliskan nama desa, kecamatan, dan kabupaten lokasi sasaran program.',
  },
  {
    id: 'ffc-005',
    jenis_proposal: 'pengabdian',
    field_name: 'kelompok_sasaran',
    label: 'Profil Kelompok Masyarakat Sasaran',
    tipe_input: 'select',
    opsi: [
      'Kelompok Usaha Mikro / UMKM Produk Lokal',
      'Kelompok Tani / Peternak / Nelayan Banyuwangi',
      'Lembaga Pendidikan / Komunitas Pemuda Desa',
      'Aparatur Desa / Badan Usaha Milik Desa (BUMDes)',
    ],
    wajib: true,
    urutan: 2,
    help_text: 'Kelompok binaan yang menjadi penerima manfaat langsung.',
  },
  {
    id: 'ffc-006',
    jenis_proposal: 'pengabdian',
    field_name: 'permasalahan_utama_mitra',
    label: 'Uraian Ringkas Masalah Prioritas Mitra',
    tipe_input: 'textarea',
    opsi: [],
    wajib: true,
    urutan: 3,
    help_text: 'Jelaskan 1-2 kendala mendesak yang akan diintervensi oleh tim dosen.',
  },
];
