export interface KaprodiVerifikasiDetail {
  id: string;
  code: string;
  scheme: string;
  budget: string;
  title: string;
  author: string;
  nidn: string;
  prodi: string;
  members: string;
  entryDate: string;
  deadlineDate: string;
  driveLink: string;
  adminVerificationDate: string;
  abstract: string;
  roadmapChecks: {
    domain: string;
    description: string;
  }[];
}

export const KAPRODI_VERIFIKASI_DATA: Record<string, KaprodiVerifikasiDetail> = {
  "PTU-2026-011": {
    id: "PTU-2026-011",
    code: "PTU-2026-011",
    scheme: "Penelitian Terapan Unggulan (PTU)",
    budget: "Rp 15.000.000",
    title:
      "Sistem Pendukung Keputusan Penjadwalan Perkuliahan Berbasis Algoritma Genetika",
    author: "Ahmad Fauzi, M.Kom.",
    nidn: "0712088502",
    prodi: "Program Studi S1 Teknik Informatika",
    members: "Dedi Hendrawan, M.Cs. · 2 Mahasiswa Teknik Informatika",
    entryDate: "17 Februari 2026",
    deadlineDate: "28 Februari 2026",
    driveLink: "https://drive.google.com/file/d/lppm-ptu-2026-011/view",
    adminVerificationDate: "16 Februari 2026",
    abstract:
      "Penelitian ini mengembangkan sistem pendukung keputusan penjadwalan perkuliahan Program Studi Teknik Informatika menggunakan algoritma genetika. Permasalahan penjadwalan manual saat ini mengakibatkan bentrok jadwal dosen dan ruang kelas pada setiap awal semester. Sistem yang diusulkan membentuk jadwal optimal dengan mempertimbangkan ketersediaan dosen, kapasitas ruang, dan distribusi beban sks. Luaran yang ditargetkan berupa artikel jurnal ilmiah terakreditasi SINTA serta perangkat lunak penjadwalan yang diimplementasikan pada prodi.",
    roadmapChecks: [
      {
        domain: "Rekayasa Data & Sistem Informasi",
        description:
          "Penjadwalan berbasis algoritma optimasi selaras dengan pustaka riset sistem cerdas prodi.",
      },
      {
        domain: "Beban & Kualifikasi Tim",
        description:
          "Ketua pengusul memiliki riwayat riset optimasi; anggota dosen dan mahasiswa proporsional.",
      },
      {
        domain: "Luaran Publikasi",
        description:
          "Target jurnal SINTA 3 sesuai indikator luaran wajib hibah internal 2026.",
      },
    ],
  },
  "PDP-2026-015": {
    id: "PDP-2026-015",
    code: "PDP-2026-015",
    scheme: "Penelitian Dosen Pemula (PDP)",
    budget: "Rp 7.500.000",
    title:
      "Aplikasi Deteksi Penyakit Daun Tanaman Padi Menggunakan Deep Learning",
    author: "Siti Nurhaliza, M.T.",
    nidn: "0725049001",
    prodi: "Program Studi S1 Teknik Informatika",
    members: "Budi Santoso, M.Kom. · 2 Mahasiswa Teknik Informatika",
    entryDate: "18 Februari 2026",
    deadlineDate: "28 Februari 2026",
    driveLink: "https://drive.google.com/file/d/lppm-pdp-2026-015/view",
    adminVerificationDate: "17 Februari 2026",
    abstract:
      "Pengembangan aplikasi mobile deteksi penyakit daun padi berbasis Convolutional Neural Network (CNN) untuk membantu petani di kawasan persawahan Banyuwangi dalam mendiagnosis penyakit hawar daun dan blas secara mandiri melalui foto kamera ponsel pintar.",
    roadmapChecks: [
      {
        domain: "Kecerdasan Buatan & Pengolahan Citra",
        description:
          "Arsitektur deep learning selaras dengan peta jalan riset visi komputer dan agro-teknologi digital.",
      },
      {
        domain: "Beban & Kualifikasi Tim",
        description:
          "Pengusul merupakan dosen pemula dengan latar belakang keilmuan artificial intelligence.",
      },
      {
        domain: "Luaran Publikasi",
        description:
          "Target jurnal nasional terakreditasi SINTA 4 dan prototipe aplikasi Android.",
      },
    ],
  },
  "PKM-2026-005": {
    id: "PKM-2026-005",
    code: "PKM-2026-005",
    scheme: "Pengabdian Kemitraan (PKM)",
    budget: "Rp 8.000.000",
    title:
      "Pelatihan Pemanfaatan Sistem Informasi Desa untuk Aparatur Desa Glagah",
    author: "Rina Wulandari, M.T.",
    nidn: "0715098801",
    prodi: "Program Studi S1 Teknik Informatika",
    members: "Bayu Pratama, M.Kom. · 3 Mahasiswa Teknik Informatika",
    entryDate: "19 Februari 2026",
    deadlineDate: "28 Februari 2026",
    driveLink: "https://drive.google.com/file/d/lppm-pkm-2026-005/view",
    adminVerificationDate: "18 Februari 2026",
    abstract:
      "Program pengabdian kepada masyarakat ini difokuskan pada peningkatan literasi teknologi aparatur Desa Glagah Banyuwangi dalam mengelola data kependudukan dan layanan surat menyurat secara daring menggunakan platform open-source Sistem Informasi Desa.",
    roadmapChecks: [
      {
        domain: "Pemberdayaan Teknologi Masyarakat",
        description:
          "Transfer teknologi tepat guna selaras dengan pilar pengabdian kemitraan wilayah kampus.",
      },
      {
        domain: "Kemitraan & Sasaran",
        description:
          "Surat kesediaan mitra dari Kantor Desa Glagah telah terverifikasi sah dan aktif.",
      },
      {
        domain: "Luaran Pengabdian",
        description:
          "Publikasi artikel pada jurnal pengabdian masyarakat ber-ISSN dan video dokumentasi kegiatan.",
      },
    ],
  },
};

