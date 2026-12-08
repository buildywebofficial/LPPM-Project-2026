"use client";

import * as React from "react";
import Link from "next/link";
import {
  Cpu,
  Users,
  ShieldCheck,
  ChevronDown,
  Coins,
  Clock,
  FileText,
  BookOpen,
  Download,
} from "lucide-react";

interface SchemeItem {
  id: string;
  num: number;
  title: string;
  summary: string;
  budget: string;
  duration: string;
  requirements: string[];
  guidance: string;
}

const SCHEMES: SchemeItem[] = [
  {
    id: "scheme-pkm",
    num: 1,
    title: "Pengabdian Kemitraan Masyarakat (PKM)",
    summary:
      "Pemberdayaan mitra non-produktif atau ekonomi mikro melalui alih teknologi tepat guna sederhana",
    budget: "Rp 15 - 25 juta",
    duration: "6 Bulan Kalender",
    requirements: [
      "Surat kesediaan kerja sama dari pimpinan mitra sasaran (UMKM/Ketua Komunitas/Desa)",
      "Curriculum Vitae (CV) ketua dan tim dosen pengusul (minimal 2 dosen dan 2 mahasiswa aktif)",
      "Surat pernyataan bebas konflik kepentingan dan komitmen penyelesaian luaran kegiatan",
    ],
    guidance:
      "Fokus pada pemberdayaan kelompok sasaran produktif atau sosial, pelatihan teknologi informasi dasar, pembuatan sistem/media promosi, serta kewajiban publikasi pada jurnal pengabdian nasional ber-ISSN atau SINTA.",
  },
  {
    id: "scheme-ppr",
    num: 2,
    title: "Pengabdian Penerapan Riset (PPR)",
    summary:
      "Hilirisasi prototipe atau produk riset keilmuan dosen ke lingkungan operasional masyarakat/mitra",
    budget: "Rp 25 - 40 juta",
    duration: "6 - 8 Bulan Kalender",
    requirements: [
      "Naskah proposal penerapan sistem atau prototipe hasil penelitian yang telah teruji",
      "Bukti luaran riset pendukung (laporan riset terdahulu, artikel jurnal, atau sertifikat HKI)",
      "Surat persetujuan uji coba dan implementasi sistem dari instansi atau kelompok mitra",
    ],
    guidance:
      "Wajib mengimplementasikan inovasi perangkat lunak atau teknologi teruji, menargetkan peningkatan efisiensi kerja mitra, serta menghasilkan sertifikat HKI Hak Cipta dan publikasi jurnal terakreditasi SINTA.",
  },
  {
    id: "scheme-desa",
    num: 3,
    title: "Pengabdian Program Desa Binaan",
    summary:
      "Program pendampingan komprehensif multiprogram untuk penguatan tata kelola desa cerdas (Smart Village)",
    budget: "Rp 40 - 60 juta",
    duration: "8 - 12 Bulan Kalender",
    requirements: [
      "Naskah kerja sama (MoU/PKS) aktif antara STIKOM PGRI Banyuwangi dengan Pemerintah Desa",
      "Peta jalan (roadmap) pembinaan desa dan keterlibatan tim dosen lintas bidang keahlian",
      "Surat komitmen dukungan sarana dan sumber daya dari pemerintah desa setempat",
    ],
    guidance:
      "Melibatkan pendampingan digitalisasi tata kelola desa: portal layanan publik desa, digitalisasi kearsipan/posyandu, pelatihan literasi informasi warga, serta penguatan unit usaha BUMDes berbasis digital.",
  },
];

export default function PengabdianPage() {
  const [activeSchemeId, setActiveSchemeId] = React.useState<string | null>(
    "scheme-pkm"
  );

  const toggleScheme = (id: string) => {
    setActiveSchemeId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9]">
      {/* 1. Page Banner & Breadcrumb */}
      <section className="bg-[#043975] text-white py-10 sm:py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          {/* Breadcrumb */}
          <nav
            className="flex items-center gap-2 text-[11px] text-[#C9D3DF] uppercase tracking-[0.5px] mb-4"
            aria-label="Jejak Navigasi"
          >
            <Link
              href="/"
              className="text-[#EAF3FA] hover:text-white transition-colors hover:underline"
            >
              Beranda
            </Link>
            <span className="text-[#8E9BAE]">/</span>
            <span className="text-[#EAF3FA]">Info Program</span>
            <span className="text-[#8E9BAE]">/</span>
            <span className="text-white">Pengabdian Masyarakat</span>
          </nav>

          <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight mb-3">
            Pengabdian kepada Masyarakat (PkM)
          </h1>
          <p className="text-sm sm:text-base text-[#EAF3FA] max-w-3xl leading-relaxed">
            Penerapan teknologi tepat guna dan kepakaran dosen STIKOM PGRI
            Banyuwangi untuk mendampingi UMKM, desa binaan, dan komunitas
            masyarakat secara berkelanjutan.
          </p>
        </div>
      </section>

      {/* 2. Main Content */}
      <main className="w-full flex-1">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 space-y-12 sm:space-y-16">
          {/* 3 Pillar Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1 */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Solusi Tepat Guna
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Mengimplementasikan keahlian teknologi informasi dan hasil riset
                terapan untuk memecahkan persoalan riil yang dihadapi mitra
                sasaran.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Kemitraan Produktif
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Menjalin kolaborasi terarah dengan pelaku UMKM, kelompok
                produktif masyarakat, dan pemerintah desa di Kabupaten
                Banyuwangi.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Kemandirian Mitra
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Memberikan pendampingan hingga mitra sasaran mampu
                mengoperasikan sistem atau memanfaatkan teknologi secara mandiri.
              </p>
            </div>
          </div>

          {/* Schemes Section Header */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#043975]">
              Skema Pengabdian Masyarakat
            </h2>
            <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
              Pilihan skema pengabdian bagi dosen pengusul berdasarkan tingkat
              kesiapan mitra dan target luaran tridharma.
            </p>
          </div>

          {/* Schemes Accordion List */}
          <div
            className="max-w-4xl mx-auto space-y-4"
            role="region"
            aria-label="Daftar Skema Pengabdian Masyarakat"
          >
            {SCHEMES.map((scheme) => {
              const isOpen = activeSchemeId === scheme.id;
              return (
                <div
                  key={scheme.id}
                  className={`bg-white border rounded-2xl overflow-hidden transition-all shadow-xs ${
                    isOpen
                      ? "border-[#043975] shadow-sm"
                      : "border-[#C9D3DF] hover:border-[#0384D6]"
                  }`}
                >
                  {/* Accordion Trigger */}
                  <button
                    type="button"
                    onClick={() => toggleScheme(scheme.id)}
                    className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F8FAFD] transition-colors"
                    aria-expanded={isOpen}
                    aria-controls={`scheme-body-${scheme.id}`}
                  >
                    <div className="flex items-center gap-4 sm:gap-5">
                      <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#043975] text-white font-bold text-base flex items-center justify-center shrink-0">
                        {scheme.num}
                      </span>
                      <div className="flex flex-col gap-1">
                        <h3 className="text-base sm:text-lg font-bold text-[#043975] leading-snug">
                          {scheme.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                          {scheme.summary}
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#52647A] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#043975]" : ""
                      }`}
                    />
                  </button>

                  {/* Accordion Body Content */}
                  {isOpen && (
                    <div
                      id={`scheme-body-${scheme.id}`}
                      className="p-5 sm:p-7 bg-[#EAF3FA]/50 border-t border-[#E4E9F0] space-y-5 animate-in fade-in duration-200"
                    >
                      {/* Grid Info: Metrics & Requirements */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Metrics Stack */}
                        <div className="flex flex-col gap-3">
                          {/* Budget */}
                          <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 flex items-center gap-3.5 shadow-xs">
                            <div className="w-9 h-9 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                              <Coins className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
                                Alokasi Anggaran
                              </span>
                              <span className="text-sm sm:text-base font-bold text-[#043975]">
                                {scheme.budget}
                              </span>
                            </div>
                          </div>

                          {/* Duration */}
                          <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 flex items-center gap-3.5 shadow-xs">
                            <div className="w-9 h-9 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                              <Clock className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
                                Durasi Kegiatan
                              </span>
                              <span className="text-sm sm:text-base font-bold text-[#043975]">
                                {scheme.duration}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Administrative Requirements */}
                        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-xs flex flex-col gap-2.5">
                          <span className="text-xs font-bold text-[#043975] uppercase tracking-wider">
                            Persyaratan Administratif
                          </span>
                          <ul className="space-y-2 text-xs sm:text-sm text-[#172B43]">
                            {scheme.requirements.map((req, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0384D6] shrink-0 mt-1.5" />
                                <span className="leading-relaxed">{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Guidance Box */}
                      <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 text-xs sm:text-sm text-[#172B43] leading-relaxed shadow-xs">
                        <strong className="text-[#043975] font-bold">
                          Panduan Teknis:{" "}
                        </strong>
                        <span>{scheme.guidance}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 4. CTA Banner: Pengajuan Usulan Pengabdian (PkM) */}
          <div className="bg-[#043975] text-white rounded-2xl p-8 sm:p-12 text-center max-w-4xl mx-auto shadow-md relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-white/10 text-[#FFBF1B] flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
              Pengajuan Usulan Pengabdian (PkM)
            </h2>
            <p className="text-xs sm:text-sm text-[#EAF3FA] max-w-xl mx-auto mb-6 leading-relaxed">
              Dosen pengusul dapat mengunduh format proposal dan panduan resmi
              tata cara pengusulan hibah pengabdian masyarakat LPPM STIKOM PGRI
              Banyuwangi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dokumen"
                className="inline-flex items-center gap-2 text-xs font-bold px-5 py-2.5 rounded-lg bg-[#FFBF1B] text-[#043975] hover:bg-[#F0AC00] transition-colors shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Template Proposal</span>
              </Link>
              <Link
                href="/dokumen"
                className="inline-flex items-center gap-2 text-xs font-semibold px-5 py-2.5 rounded-lg border border-white/40 text-white hover:bg-white/10 hover:border-white transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Panduan Pengabdian</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

