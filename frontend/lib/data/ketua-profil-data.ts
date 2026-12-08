export interface KetuaProfilData {
  nama: string;
  nidn: string;
  jabatan: string;
  prodi: string;
  homebase: string;
  email: string;
  noHp: string;
  avatar: string | null;
  statusDosen: string;
  roles: string[];
}

export interface KetuaInstitutionMetric {
  title: string;
  value: string;
  desc: string;
  highlightColor?: string;
}

export interface KetuaDutyItem {
  id: number;
  title: string;
  desc: string;
}

export interface KetuaDecisionHistoryItem {
  nomor: string;
  perihal: string;
  tanggal: string;
  status: string;
}

export const DEFAULT_KETUA_PROFIL: KetuaProfilData = {
  nama: "—",
  nidn: "—",
  jabatan: "—",
  prodi: "—",
  homebase: "—",
  email: "—",
  noHp: "—",
  avatar: null,
  statusDosen: "—",
  roles: [],
};

export const KETUA_INSTITUTION_METRICS: KetuaInstitutionMetric[] = [];

export const KETUA_DUTIES: KetuaDutyItem[] = [
  {
    id: 1,
    title: "Pengesahan Rencana Strategis (Renstra) Penelitian & PKM",
    desc: "Menetapkan arah peta jalan riset unggulan komputasi dan kecerdasan artifisial STIKOM PGRI Banyuwangi.",
  },
  {
    id: 2,
    title: "Penetapan Pagu Anggaran Hibah Internal Tahunan",
    desc: "Mengalokasikan dana hibah DIPA institusi secara akuntabel dan transparan untuk seluruh program studi.",
  },
  {
    id: 3,
    title: "Penerbitan Surat Tugas (ST) Pelaksanaan Hibah",
    desc: "Menandatangani penetapan usulan riset dan abdimas yang telah lolos uji kelayakan reviewer independen.",
  },
  {
    id: 4,
    title: "Pengawasan Akuntabilitas & Penjaminan Mutu Luaran (IKU)",
    desc: "Memastikan tercapainya target publikasi ilmiah jurnal terakreditasi, prosiding, serta perolehan hak paten/HKI.",
  },
];

export const KETUA_DECISION_HISTORY: KetuaDecisionHistoryItem[] = [];

