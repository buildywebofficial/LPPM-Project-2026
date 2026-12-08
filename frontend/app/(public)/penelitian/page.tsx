"use client";

import * as React from "react";
import Link from "next/link";
import {
  Compass,
  Users,
  Award,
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
    id: "scheme-pdp",
    num: 1,
    title: "Penelitian Dosen Pemula (PDP)",
    summary:
      "Skema pembinaan bagi dosen asisten ahli dan lektor untuk mematangkan kapasitas metodologi dan riset mandiri",
    budget: "Rp 15 - 25 juta",
    duration: "8 - 12 Bulan Kalender",
    requirements: [
      "Ketua pengusul dosen tetap ber-NIDN dengan jabatan fungsional Asisten Ahli atau Lektor",
      "Melibatkan minimal 1-2 mahasiswa aktif STIKOM PGRI Banyuwangi dalam tim",
      "Naskah proposal lengkap dan surat persetujuan dari Ketua Program Studi",
    ],
    guidance:
      "Fokus pada verifikasi teori, eksperimen algoritma, analisis komparasi sistem, dengan target luaran wajib artikel pada jurnal nasional terakreditasi SINTA 3 - 6.",
  },
  {
    id: "scheme-pt",
    num: 2,
    title: "Penelitian Terapan (PT)",
    summary:
      "Pengembangan produk teknologi informasi yang memiliki kesiapan implementasi pada mitra industri atau publik",
    budget: "Rp 25 - 45 juta",
    duration: "12 Bulan Kalender",
    requirements: [
      "Ketua pengusul berpendidikan minimal S2 dan memiliki rekam jejak publikasi relevan",
      "Surat dukungan resmi atau perjanjian kerja sama (PKS) dari mitra pengguna produk",
      "Naskah proposal memuat rancangan metode pengujian perangkat lunak dan analisis kelayakan",
    ],
    guidance:
      "Wajib menghasilkan prototipe sistem teruji, dokumen rancang bangun teknis, pendaftaran Hak Cipta perangkat lunak ke Ditjen KI, serta artikel jurnal terakreditasi minimal SINTA 3.",
  },
  {
    id: "scheme-pkk",
    num: 3,
    title: "Penelitian Kerjasama Kolaboratif (PKK)",
    summary:
      "Riset strategis kemitraan lintas institusi atau industri untuk menyelesaikan isu digitalisasi kawasan Banyuwangi",
    budget: "Rp 40 - 75 juta",
    duration: "12 - 18 Bulan Kalender",
    requirements: [
      "Proposal bersama (joint research) yang melibatkan peneliti dari perguruan tinggi luar atau mitra industri",
      "Naskah Perjanjian Kerjasama (MoU/MoA) aktif yang disahkan pimpinan institusi",
      "Rencana pembagian kontribusi ilmiah, penggunaan dana, dan pembagian hak cipta luaran",
    ],
    guidance:
      "Menargetkan artikel jurnal bereputasi tinggi (SINTA 2 atau jurnal internasional terindeks bereputasi), perolehan paten sederhana/hak cipta sistem, serta naskah kebijakan implementasi teknologi daerah.",
  },
];

export default function PenelitianPage() {
  const [activeSchemeId, setActiveSchemeId] = React.useState<string | null>(
    "scheme-pdp"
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
            <span className="text-white">Program Penelitian</span>
          </nav>

          <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight mb-3">
            Program Penelitian Dosen
          </h1>
          <p className="text-sm sm:text-base text-[#EAF3FA] max-w-3xl leading-relaxed">
            Pendanaan hibah riset institusi bagi dosen STIKOM PGRI Banyuwangi untuk
            menghasilkan publikasi ilmiah bereputasi, prototipe sistem, dan
            kekayaan intelektual bernilai guna.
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
                  <Compass className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Substansi &amp; Roadmap
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Penyusunan usulan riset yang terarah sesuai peta jalan keilmuan
                informatika dan berorientasi pada pemecahan masalah yang jelas.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Kolaborasi Riset
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Komposisi tim peneliti dosen lintas keahlian yang secara aktif
                melibatkan mahasiswa dalam pengumpulan data dan pengujian sistem.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Target Luaran
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Kewajiban capaian luaran berupa artikel jurnal ilmiah
                terakreditasi SINTA, prosiding seminar nasional, atau sertifikat
                HKI.
              </p>
            </div>
          </div>

          {/* Schemes Section Header */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#043975]">
              Skema Penelitian Dosen
            </h2>
            <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
              Pilihan skema penelitian bagi dosen pengusul berdasarkan tingkat
              kematangan riset dan target luaran tridharma.
            </p>
          </div>

          {/* Schemes Accordion List */}
          <div
            className="max-w-4xl mx-auto space-y-4"
            role="region"
            aria-label="Daftar Skema Penelitian"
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
                                Durasi Riset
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
                                <span className="w-1.5 h-1.5 rounded-full bg-[#043975] shrink-0 mt-1.5" />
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

          {/* 4. CTA Banner: Pengajuan Usulan Penelitian Dosen */}
          <div className="bg-[#043975] text-white rounded-2xl p-8 sm:p-12 text-center max-w-4xl mx-auto shadow-md relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-white/10 text-[#FFBF1B] flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
              Pengajuan Usulan Penelitian Dosen
            </h2>
            <p className="text-xs sm:text-sm text-[#EAF3FA] max-w-xl mx-auto mb-6 leading-relaxed">
              Dosen pengusul dapat mengunduh format panduan penulisan proposal,
              lembar pengesahan, dan rincian anggaran biaya (RAB) resmi LPPM
              STIKOM PGRI Banyuwangi.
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
                <span>Panduan Penelitian</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

