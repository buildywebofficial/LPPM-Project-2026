"use client";

import * as React from "react";
import Link from "next/link";
import {
  Users,
  MapPin,
  Award,
  ChevronDown,
  Clock,
  BookOpen,
  Check,
  Download,
  Phone,
  GraduationCap,
  FileCheck,
} from "lucide-react";

interface SchemeItem {
  id: string;
  num: number;
  title: string;
  summary: string;
  duration: string;
  credits: string;
  requirements: string[];
  guidance: string;
}

const SCHEMES: SchemeItem[] = [
  {
    id: "scheme-kkn-reguler",
    num: 1,
    title: "KKN Reguler",
    summary:
      "Pemberdayaan masyarakat desa dan penguatan tata kelola administrasi lembaga lokal",
    duration: "45 Hari Kalender (6 Minggu)",
    credits: "4 SKS Tridharma",
    requirements: [
      "Penempatan kelompok oleh panitia LPPM di desa binaan mitra kampus",
      "Pengisian logbook kegiatan harian dan pengunggahan laporan mingguan secara daring",
      "Pembimbingan dan monitoring lapangan berkala oleh Dosen Pembimbing Lapangan (DPL)",
    ],
    guidance:
      "Fokus pada pendataan administrasi kependudukan desa, pelatihan komputer dasar bagi staf kantor desa, edukasi etika bermedia sosial, serta literasi digital bagi pemuda karang taruna.",
  },
  {
    id: "scheme-kkn-tematik",
    num: 2,
    title: "KKN Tematik",
    summary:
      "Penerapan teknologi tepat guna untuk digitalisasi layanan desa dan fasilitas umum",
    duration: "45 - 60 Hari Kalender",
    credits: "4 SKS Tridharma",
    requirements: [
      "Proposal program kerja tematik kelompok telah disetujui DPL dan Pemerintah Desa",
      "Koordinasi terarah dengan dinas sektoral Pemkab Banyuwangi atau pengelola fasilitas publik",
      "Menghasilkan luaran nyata berupa prototipe modul sistem informasi, peta digital, atau aplikasi desa",
    ],
    guidance:
      "Fokus pada penerapan inovasi teknologi informasi untuk kebutuhan desa, seperti modul sistem informasi layanan administrasi desa, digitalisasi pencatatan posyandu warga, dan pemetaan potensi desa berbasis web.",
  },
  {
    id: "scheme-kkn-umkm",
    num: 3,
    title: "KKN Kemitraan UMKM",
    summary:
      "Pendampingan langsung bagi pelaku UMKM lokal dalam transformasi digital dan tata kelola usaha",
    duration: "45 Hari Kalender (6 Minggu)",
    credits: "4 SKS Tridharma",
    requirements: [
      "Surat kesediaan kemitraan dari pelaku UMKM sasaran di Kabupaten Banyuwangi",
      "Analisis kebutuhan awal terkait promosi produk, pembukuan kas, atau legalitas usaha",
      "Penyusunan modul pelatihan atau luaran pendampingan usaha yang terverifikasi DPL",
    ],
    guidance:
      "Fokus pada pendampingan teknis adopsi pembayaran digital (QRIS), foto produk & pembuatan katalog promosi online, pencatatan transaksi sederhana via aplikasi ponsel, serta fasilitasi perizinan usaha (NIB).",
  },
];

export default function KknPage() {
  const [activeSchemeId, setActiveSchemeId] = React.useState<string | null>(
    "scheme-kkn-reguler"
  );

  const toggleScheme = (id: string) => {
    setActiveSchemeId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9]">
      {/* ========================================================
          1. PAGE BANNER & BREADCRUMB
         ======================================================== */}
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
            <span className="text-white">Kuliah Kerja Nyata (KKN)</span>
          </nav>

          <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight mb-3">
            Kuliah Kerja Nyata (KKN)
          </h1>
          <p className="text-sm sm:text-base text-[#EAF3FA] max-w-3xl leading-relaxed">
            Program pengabdian mahasiswa dalam mempraktikkan kompetensi
            teknologi informasi untuk pemberdayaan masyarakat desa dan penguatan
            UMKM di Kabupaten Banyuwangi.
          </p>
        </div>
      </section>

      {/* ========================================================
          2. MAIN CONTENT
         ======================================================== */}
      <main className="w-full flex-1">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 space-y-12 sm:space-y-16">
          {/* 3 Pillar Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1 */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Pengalaman Nyata
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Dapatkan pengalaman langsung mengaplikasikan ilmu teknologi
                informasi di tengah masyarakat desa guna memecahkan persoalan
                lokal secara terarah.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Mitra Strategis
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Penempatan kelompok mahasiswa tersebar di desa binaan mitra kampus,
                sentra UMKM produktif, dan wilayah pesisir Kabupaten Banyuwangi.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-[#043975] leading-snug">
                  Pengembangan Karakter
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
                Mengasah kepemimpinan lapangan, komunikasi publik, kepekaan
                etika sosial, dan kerja sama tim antarmahasiswa program studi TI
                dan MI.
              </p>
            </div>
          </div>

          {/* Schemes Section Header */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#043975]">
              Skema Program KKN
            </h2>
            <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
              Pilihan skema KKN berdasarkan fokus kegiatan, kebutuhan mitra
              lapangan, dan bobot ekuivalensi akademik.
            </p>
          </div>

          {/* Schemes Accordion List */}
          <div
            className="max-w-4xl mx-auto space-y-4"
            role="region"
            aria-label="Daftar Skema Program KKN"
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
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-4 sm:gap-5">
                      <span className="w-10 sm:w-11 h-10 sm:h-11 rounded-lg bg-[#043975] text-white font-bold flex items-center justify-center shrink-0 text-sm sm:text-base">
                        {scheme.num}
                      </span>
                      <div className="space-y-0.5 sm:space-y-1">
                        <h3 className="text-base sm:text-lg font-bold text-[#043975] leading-snug">
                          {scheme.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#52647A]">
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

                  {/* Accordion Content */}
                  {isOpen && (
                    <div className="p-5 sm:p-6 pt-0 border-t border-[#E4E9F0] bg-[#FAFCFE] space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
                        {/* Metrics Stack */}
                        <div className="space-y-3.5">
                          <div className="bg-white border border-[#E4E9F0] rounded-lg p-4 flex items-center gap-3.5 shadow-xs">
                            <div className="w-10 h-10 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                              <Clock className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E9BAE] block">
                                Durasi Pelaksanaan
                              </span>
                              <span className="text-sm sm:text-base font-bold text-[#043975]">
                                {scheme.duration}
                              </span>
                            </div>
                          </div>

                          <div className="bg-white border border-[#E4E9F0] rounded-lg p-4 flex items-center gap-3.5 shadow-xs">
                            <div className="w-10 h-10 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                              <BookOpen className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E9BAE] block">
                                Bobot SKS Akademik
                              </span>
                              <span className="text-sm sm:text-base font-bold text-[#043975]">
                                {scheme.credits}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Requirements Card */}
                        <div className="bg-white border border-[#E4E9F0] rounded-lg p-4 sm:p-5 flex flex-col justify-between shadow-xs">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#043975] mb-2.5 block">
                            Ketentuan Pelaksanaan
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
                      <div className="bg-white border border-[#C9D3DF] rounded-lg p-4 text-xs sm:text-sm text-[#172B43] leading-relaxed shadow-xs">
                        <strong className="text-[#043975]">
                          Fokus Kegiatan:{" "}
                        </strong>
                        {scheme.guidance}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ========================================================
              3. PERSYARATAN PESERTA KKN (AKADEMIK VS ADMINISTRATIF)
             ======================================================== */}
          <section className="max-w-4xl mx-auto bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-10 shadow-xs">
            <div className="text-center mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-[#043975]">
                Persyaratan Peserta KKN
              </h2>
              <p className="text-xs sm:text-sm text-[#52647A] mt-1.5 leading-relaxed">
                Pastikan seluruh kualifikasi akademik dan kelengkapan
                administratif berikut telah terpenuhi sebelum mendaftar.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {/* Kolom 1: Akademik */}
              <div className="bg-[#F8FAFC] border border-[#E4E9F0] rounded-xl p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3 pb-3 border-b border-[#E4E9F0]">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#043975]">
                    Akademik
                  </h3>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3 text-xs sm:text-sm text-[#172B43] leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>Telah menyelesaikan minimal 100 SKS</span>
                  </li>
                  <li className="flex items-start gap-3 text-xs sm:text-sm text-[#172B43] leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>Indeks Prestasi Kumulatif (IPK) minimal 2.0</span>
                  </li>
                  <li className="flex items-start gap-3 text-xs sm:text-sm text-[#172B43] leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>Tidak sedang cuti akademik pada semester berjalan</span>
                  </li>
                </ul>
              </div>

              {/* Kolom 2: Administratif */}
              <div className="bg-[#F8FAFC] border border-[#E4E9F0] rounded-xl p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3 pb-3 border-b border-[#E4E9F0]">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF3FA] text-[#043975] flex items-center justify-center shrink-0">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#043975]">
                    Administratif
                  </h3>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3 text-xs sm:text-sm text-[#172B43] leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>Surat persetujuan dari akademik / program studi</span>
                  </li>
                  <li className="flex items-start gap-3 text-xs sm:text-sm text-[#172B43] leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>Surat keterangan sehat resmi dari puskesmas / klinik</span>
                  </li>
                  <li className="flex items-start gap-3 text-xs sm:text-sm text-[#172B43] leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>Fotokopi KTP dan Kartu Tanda Mahasiswa (KTM) aktif</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* ========================================================
              4. CTA BANNER (PENDAFTARAN PROGRAM KKN)
             ======================================================== */}
          <div className="bg-[#043975] text-white rounded-2xl p-8 sm:p-12 text-center max-w-4xl mx-auto shadow-md flex flex-col items-center gap-4">
            <GraduationCap className="w-9 h-9 text-[#FFBF1B]" />
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Pendaftaran Program KKN
            </h2>
            <p className="text-xs sm:text-sm text-white/90 max-w-xl leading-relaxed">
              Pendaftaran KKN dibuka setiap semester sesuai kalender akademik
              STIKOM PGRI Banyuwangi. Unduh panduan teknis dan persiapkan berkas
              persyaratan bersama kelompok Anda.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto mt-2">
              <Link
                href="/dokumen"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#FFBF1B] text-[#043975] font-bold text-sm hover:bg-[#F0AC00] transition-colors shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Panduan KKN</span>
              </Link>
              <a
                href="mailto:lppm@stikompgri-bwi.ac.id"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-transparent text-white border border-white/40 font-semibold text-sm hover:bg-white/10 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Hubungi Koordinator KKN</span>
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

