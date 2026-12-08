export interface FundedProposalReport {
  code: string;
  title: string;
  scheme: string;
  category: "Penelitian" | "Pengabdian" | "KKN";
  fundingSource: string;
  approvedBudget: string;
  kemajuan: {
    driveLink: string;
    notes: string;
    status: string;
    statusVariant: "success" | "warning" | "info";
    submittedAt?: string;
  };
  akhir: {
    driveLink: string;
    notes: string;
    status: string;
    statusVariant: "success" | "warning" | "info";
    submittedAt?: string;
  };
}

export const FUNDED_PROPOSALS: FundedProposalReport[] = [
  {
    code: "PKM-2025-008",
    title: "Pelatihan Digital Marketing & QRIS UMKM Lereng Ijen",
    scheme: "Pengabdian Kepada Masyarakat (PKM)",
    category: "Pengabdian",
    fundingSource: "Hibah Internal",
    approvedBudget: "Rp 10.000.000",
    kemajuan: {
      driveLink:
        "https://drive.google.com/file/d/1Kemajuan-PKM-2025-008-DriveLink/view",
      notes:
        'Naskah artikel pengabdian berjudul "Pemberdayaan UMKM Kopi Ijen Melalui Digitalisasi Finansial" telah selesai disusun dan dalam proses review internal untuk submit ke Jurnal Pengabdian SINTA 5.',
      status: "Telah Dikirim",
      statusVariant: "success",
      submittedAt: "10 November 2025",
    },
    akhir: {
      driveLink:
        "https://drive.google.com/file/d/1LaporanAkhir-PKM-2025-008-DriveLink/view",
      notes:
        "Artikel ilmiah telah diterbitkan pada Jurnal Pengabdian Masyarakat Vol. 4 No. 1 (SINTA 4) dan 1 Hak Cipta Buku Saku Panduan Digital UMKM telah terdaftar resmi di DJKI Kemenkumham.",
      status: "Belum Dikirim",
      statusVariant: "warning",
    },
  },
  {
    code: "PTU-2025-001",
    title: "Audit Kematangan Cyber Security Layanan Publik Daerah",
    scheme: "Penelitian Terapan Unggulan (PTU)",
    category: "Penelitian",
    fundingSource: "Hibah Internal",
    approvedBudget: "Rp 22.500.000",
    kemajuan: {
      driveLink:
        "https://drive.google.com/file/d/1Kemajuan-PTU-2025-001-DriveLink/view",
      notes:
        "Pengujian penetrasi pada 5 domain OPD Pemerintah Kabupaten Banyuwangi telah diselesaikan dengan 12 temuan kerentanan menengah-tinggi.",
      status: "Telah Dikirim",
      statusVariant: "success",
      submittedAt: "28 Oktober 2025",
    },
    akhir: {
      driveLink: "",
      notes: "",
      status: "Belum Dikirim",
      statusVariant: "warning",
    },
  },
  {
    code: "KKN-2025-003",
    title: "Pemberdayaan Ekonomi Kreatif Digital Desa Wisata Tamansari",
    scheme: "KKN Tematik Kolaboratif",
    category: "KKN",
    fundingSource: "Hibah Internal",
    approvedBudget: "Rp 12.000.000",
    kemajuan: {
      driveLink:
        "https://drive.google.com/file/d/1Kemajuan-KKN-2025-003-DriveLink/view",
      notes:
        "Pendampingan pembentukan website katalog digital homestay desa telah mencapai 60% dan diuji coba oleh Pokdarwis.",
      status: "Telah Dikirim",
      statusVariant: "success",
      submittedAt: "5 November 2025",
    },
    akhir: {
      driveLink: "",
      notes: "",
      status: "Belum Dikirim",
      statusVariant: "warning",
    },
  },
];

