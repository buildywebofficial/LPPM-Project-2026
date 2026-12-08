import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil LPPM · STIKOM PGRI Banyuwangi",
  description:
    "Profil kelembagaan, visi misi, struktur organisasi pengelola, dan alur pelaksanaan program penelitian serta pengabdian masyarakat LPPM STIKOM PGRI Banyuwangi.",
};

export default function ProfilLppmPage() {
  return (
    <main className="w-full flex flex-col font-sans">
      {/* ========================================================
          1. PAGE BANNER & BREADCRUMB
         ======================================================== */}
      <section className="w-full bg-[#043975] text-white py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          {/* Breadcrumb Nav */}
          <nav
            className="flex items-center gap-2 text-xs text-[#C9D3DF] mb-4 uppercase tracking-[0.5px]"
            aria-label="Jejak Navigasi"
          >
            <Link
              href="/"
              className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
            >
              Beranda
            </Link>
            <span className="text-[#8E9BAE]">/</span>
            <span className="text-white">Profil Lembaga</span>
          </nav>

          <h1 className="text-3xl sm:text-[34px] font-bold text-white leading-tight mb-3 tracking-[-0.3px]">
            Profil LPPM STIKOM PGRI Banyuwangi
          </h1>
          <p className="text-sm sm:text-base text-[#EAF3FA] max-w-[860px] leading-relaxed">
            Informasi visi, misi, struktur organisasi pengelola, dan alur
            pelaksanaan kegiatan tridharma di lingkungan STIKOM PGRI Banyuwangi.
          </p>
        </div>
      </section>

      {/* ========================================================
          2. SUBPAGE STICKY TABS
         ======================================================== */}
      <nav
        className="sticky top-[76px] z-40 bg-white border-b border-[#C9D3DF] shadow-[0_1px_2px_0_rgba(12,12,13,0.05)]"
        aria-label="Menu Bagian Halaman"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 flex gap-6 overflow-x-auto">
          <a
            href="#visi-misi"
            className="inline-block py-3.5 px-1 text-[13px] font-semibold text-[#043975] border-b-[3px] border-[#043975] whitespace-nowrap"
          >
            Visi &amp; Misi
          </a>
          <a
            href="#struktur-organisasi"
            className="inline-block py-3.5 px-1 text-[13px] font-semibold text-[#52647A] hover:text-[#043975] border-b-[3px] border-transparent hover:border-[#043975] transition-colors whitespace-nowrap"
          >
            Struktur Organisasi
          </a>
          <a
            href="#alur-kegiatan"
            className="inline-block py-3.5 px-1 text-[13px] font-semibold text-[#52647A] hover:text-[#043975] border-b-[3px] border-transparent hover:border-[#043975] transition-colors whitespace-nowrap"
          >
            Alur Kegiatan
          </a>
        </div>
      </nav>

      {/* ========================================================
          MAIN BODY CONTENT
         ======================================================== */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-12 flex flex-col gap-14">
        {/* ========================================================
            SEKSI 1: VISI & MISI LPPM
           ======================================================== */}
        <section id="visi-misi" className="scroll-mt-36">
          <div className="border-b-2 border-[#C9D3DF] pb-3 mb-6">
            <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
              Visi &amp; Misi LPPM
            </h2>
            <p className="text-[13px] text-[#52647A] mt-1 max-w-[720px]">
              Arah kebijakan strategis LPPM STIKOM PGRI Banyuwangi dalam
              mewujudkan tridharma perguruan tinggi bidang penelitian dan
              pengabdian masyarakat.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-6">
            {/* Kartu Visi */}
            <div className="bg-[#043975] text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between border border-[#043975] shadow-sm">
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <span className="bg-[#FFBF1B] text-[#043975] text-[11px] font-bold px-2.5 py-1 rounded tracking-wider uppercase">
                    VISI LPPM 2030
                  </span>
                </div>
                <blockquote className="text-lg font-semibold leading-relaxed text-white mb-6">
                  &ldquo;Menjadi pusat riset terapan dan inovasi pengabdian
                  masyarakat berbasis teknologi informasi yang unggul, berdaya
                  saing, serta berdampak nyata bagi kemandirian masyarakat pada
                  tahun 2030.&rdquo;
                </blockquote>
              </div>
              <div className="text-xs text-[#EAF3FA] border-t border-white/15 pt-4">
                Ditetapkan berdasarkan Renstra LPPM STIKOM PGRI Banyuwangi
                Periode 2022 - 2030.
              </div>
            </div>

            {/* Kartu Misi */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-7 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-[#043975] mb-5">
                Misi Utama Lembaga
              </h3>
              <ul className="flex flex-col gap-4">
                <li className="flex items-start gap-4">
                  <div className="w-7 h-7 bg-[#EAF3FA] text-[#043975] font-bold text-[13px] flex items-center justify-center rounded-lg border border-[#C9D3DF] shrink-0">
                    1
                  </div>
                  <div className="text-[13px] text-[#172B43] leading-relaxed">
                    <strong className="font-semibold text-[#043975]">
                      Peningkatan Kualitas Riset:
                    </strong>{" "}
                    Memfasilitasi dosen dan mahasiswa dalam menghasilkan
                    penelitian terapan bermutu yang terbit di jurnal nasional
                    terakreditasi.
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="w-7 h-7 bg-[#EAF3FA] text-[#043975] font-bold text-[13px] flex items-center justify-center rounded-lg border border-[#C9D3DF] shrink-0">
                    2
                  </div>
                  <div className="text-[13px] text-[#172B43] leading-relaxed">
                    <strong className="font-semibold text-[#043975]">
                      Penerapan Teknologi Tepat Guna:
                    </strong>{" "}
                    Mendorong penerapan hasil riset bidang informatika untuk
                    menjawab kebutuhan nyata UMKM dan masyarakat di Banyuwangi.
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="w-7 h-7 bg-[#EAF3FA] text-[#043975] font-bold text-[13px] flex items-center justify-center rounded-lg border border-[#C9D3DF] shrink-0">
                    3
                  </div>
                  <div className="text-[13px] text-[#172B43] leading-relaxed">
                    <strong className="font-semibold text-[#043975]">
                      Perlindungan Kekayaan Intelektual:
                    </strong>{" "}
                    Memberikan pendampingan perlindungan hak cipta dan paten
                    sederhana atas karya perangkat lunak civitas akademika.
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="w-7 h-7 bg-[#EAF3FA] text-[#043975] font-bold text-[13px] flex items-center justify-center rounded-lg border border-[#C9D3DF] shrink-0">
                    4
                  </div>
                  <div className="text-[13px] text-[#172B43] leading-relaxed">
                    <strong className="font-semibold text-[#043975]">
                      Tata Kelola Akuntabel &amp; Transparan:
                    </strong>{" "}
                    Menyelenggarakan proses seleksi, review, dan pelaporan
                    proposal kegiatan secara adil, objektif, dan tepat waktu.
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ========================================================
            SEKSI 2: STRUKTUR ORGANISASI (Bagan Hierarkis)
           ======================================================== */}
        <section id="struktur-organisasi" className="scroll-mt-36">
          <div className="border-b-2 border-[#C9D3DF] pb-3 mb-6">
            <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
              Struktur Organisasi
            </h2>
            <p className="text-[13px] text-[#52647A] mt-1 max-w-[720px]">
              Bagan struktur kelembagaan Lembaga Penelitian dan Pengabdian kepada
              Masyarakat (LPPM) STIKOM PGRI Banyuwangi.
            </p>
          </div>

          {/* Canvas Bagan dengan Container Scroll Horizontal */}
          <div className="w-full overflow-x-auto pb-2">
            <div className="min-w-[820px] bg-white border border-[#C9D3DF] rounded-2xl py-11 px-8 shadow-sm flex flex-col items-center">
              {/* Header Bagan */}
              <div className="text-center mb-9">
                <h3 className="text-[19px] font-extrabold text-[#043975] tracking-[0.5px] uppercase mb-1">
                  STRUKTUR ORGANISASI LPPM
                </h3>
                <h4 className="text-[17px] font-bold text-[#172B43]">
                  STIKOM PGRI Banyuwangi
                </h4>
              </div>

              {/* Konten Bagan Hierarki */}
              <div className="w-full flex flex-col items-center">
                {/* Level 1: KETUA */}
                <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3.5 px-8 font-bold text-[#043975] text-[15px] tracking-[0.8px] text-center shadow-sm min-w-[240px] max-w-[280px]">
                  KETUA
                </div>

                {/* Stem Garis Vertikal */}
                <div className="w-[2px] h-8 bg-[#043975]" />

                {/* Bus Horizontal Menghubungkan 4 Cabang */}
                <div className="relative w-full max-w-[960px] mx-auto">
                  <div className="absolute top-0 left-[12.5%] w-[75%] h-[2px] bg-[#043975]" />

                  {/* 4 Kolom Cabang Divisi */}
                  <div className="grid grid-cols-4 w-full pt-0">
                    {/* Cabang 1: Penelitian */}
                    <div className="flex flex-col items-center px-2.5">
                      <div className="flex justify-center items-start text-[#043975]">
                        <svg
                          width="12"
                          height="36"
                          viewBox="0 0 12 36"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="6"
                            y1="0"
                            x2="6"
                            y2="28"
                            stroke="#043975"
                            strokeWidth="2"
                          />
                          <polygon points="6,36 1,26 11,26" fill="#043975" />
                        </svg>
                      </div>
                      <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3 px-3 font-bold text-[#043975] text-[13.5px] tracking-[0.5px] text-center shadow-sm w-full max-w-[185px]">
                        PENELITIAN
                      </div>
                      <div className="flex justify-center items-start text-[#043975]">
                        <svg
                          width="12"
                          height="38"
                          viewBox="0 0 12 38"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="6"
                            y1="0"
                            x2="6"
                            y2="30"
                            stroke="#043975"
                            strokeWidth="2"
                          />
                          <polygon points="6,38 1,28 11,28" fill="#043975" />
                        </svg>
                      </div>
                      <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3 px-3 font-semibold text-[#172B43] text-sm text-center shadow-sm w-full max-w-[185px]">
                        Staff
                      </div>
                    </div>

                    {/* Cabang 2: Pengabdian */}
                    <div className="flex flex-col items-center px-2.5">
                      <div className="flex justify-center items-start text-[#043975]">
                        <svg
                          width="12"
                          height="36"
                          viewBox="0 0 12 36"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="6"
                            y1="0"
                            x2="6"
                            y2="28"
                            stroke="#043975"
                            strokeWidth="2"
                          />
                          <polygon points="6,36 1,26 11,26" fill="#043975" />
                        </svg>
                      </div>
                      <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3 px-3 font-bold text-[#043975] text-[13.5px] tracking-[0.5px] text-center shadow-sm w-full max-w-[185px]">
                        PENGABDIAN
                      </div>
                      <div className="flex justify-center items-start text-[#043975]">
                        <svg
                          width="12"
                          height="38"
                          viewBox="0 0 12 38"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="6"
                            y1="0"
                            x2="6"
                            y2="30"
                            stroke="#043975"
                            strokeWidth="2"
                          />
                          <polygon points="6,38 1,28 11,28" fill="#043975" />
                        </svg>
                      </div>
                      <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3 px-3 font-semibold text-[#172B43] text-sm text-center shadow-sm w-full max-w-[185px]">
                        Staff
                      </div>
                    </div>

                    {/* Cabang 3: Jurnal */}
                    <div className="flex flex-col items-center px-2.5">
                      <div className="flex justify-center items-start text-[#043975]">
                        <svg
                          width="12"
                          height="36"
                          viewBox="0 0 12 36"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="6"
                            y1="0"
                            x2="6"
                            y2="28"
                            stroke="#043975"
                            strokeWidth="2"
                          />
                          <polygon points="6,36 1,26 11,26" fill="#043975" />
                        </svg>
                      </div>
                      <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3 px-3 font-bold text-[#043975] text-[13.5px] tracking-[0.5px] text-center shadow-sm w-full max-w-[185px]">
                        JURNAL
                      </div>
                      <div className="flex justify-center items-start text-[#043975]">
                        <svg
                          width="12"
                          height="38"
                          viewBox="0 0 12 38"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="6"
                            y1="0"
                            x2="6"
                            y2="30"
                            stroke="#043975"
                            strokeWidth="2"
                          />
                          <polygon points="6,38 1,28 11,28" fill="#043975" />
                        </svg>
                      </div>
                      <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3 px-3 font-semibold text-[#172B43] text-sm text-center shadow-sm w-full max-w-[185px]">
                        Staff
                      </div>
                    </div>

                    {/* Cabang 4: HKI */}
                    <div className="flex flex-col items-center px-2.5">
                      <div className="flex justify-center items-start text-[#043975]">
                        <svg
                          width="12"
                          height="36"
                          viewBox="0 0 12 36"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="6"
                            y1="0"
                            x2="6"
                            y2="28"
                            stroke="#043975"
                            strokeWidth="2"
                          />
                          <polygon points="6,36 1,26 11,26" fill="#043975" />
                        </svg>
                      </div>
                      <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3 px-3 font-bold text-[#043975] text-[13.5px] tracking-[0.5px] text-center shadow-sm w-full max-w-[185px]">
                        HKI
                      </div>
                      <div className="flex justify-center items-start text-[#043975]">
                        <svg
                          width="12"
                          height="38"
                          viewBox="0 0 12 38"
                          fill="none"
                          aria-hidden="true"
                        >
                          <line
                            x1="6"
                            y1="0"
                            x2="6"
                            y2="30"
                            stroke="#043975"
                            strokeWidth="2"
                          />
                          <polygon points="6,38 1,28 11,28" fill="#043975" />
                        </svg>
                      </div>
                      <div className="bg-white border-2 border-[#043975] rounded-[10px] py-3 px-3 font-semibold text-[#172B43] text-sm text-center shadow-sm w-full max-w-[185px]">
                        Staff
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            SEKSI 3: ALUR KEGIATAN (6 Tahapan Alur Program)
           ======================================================== */}
        <section id="alur-kegiatan" className="scroll-mt-36">
          <div className="border-b-2 border-[#C9D3DF] pb-3 mb-6">
            <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
              Alur Pelaksanaan Program
            </h2>
            <p className="text-[13px] text-[#52647A] mt-1 max-w-[720px]">
              Tahapan pengusulan, verifikasi, penilaian, hingga pelaporan akhir
              kegiatan penelitian dan pengabdian masyarakat di lingkungan STIKOM
              PGRI Banyuwangi.
            </p>
          </div>

          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              {/* Step 1 */}
              <div className="bg-[#F4F6F9] border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2">
                <div className="w-6 h-6 bg-[#043975] text-white text-xs font-bold flex items-center justify-center rounded">
                  1
                </div>
                <h3 className="text-xs font-bold text-[#043975] leading-snug">
                  Pengajuan Usulan
                </h3>
                <p className="text-[11px] text-[#52647A] leading-relaxed">
                  Dosen pengusul mengisi formulir usulan dan mengunggah berkas
                  proposal lengkap melalui portal sistem LPPM.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-[#F4F6F9] border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2">
                <div className="w-6 h-6 bg-[#043975] text-white text-xs font-bold flex items-center justify-center rounded">
                  2
                </div>
                <h3 className="text-xs font-bold text-[#043975] leading-snug">
                  Verifikasi Kaprodi
                </h3>
                <p className="text-[11px] text-[#52647A] leading-relaxed">
                  Ketua Program Studi memverifikasi kesesuaian roadmap keilmuan,
                  kepatuhan beban SKS, dan susunan tim dosen.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-[#F4F6F9] border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2">
                <div className="w-6 h-6 bg-[#043975] text-white text-xs font-bold flex items-center justify-center rounded">
                  3
                </div>
                <h3 className="text-xs font-bold text-[#043975] leading-snug">
                  Penilaian Reviewer
                </h3>
                <p className="text-[11px] text-[#52647A] leading-relaxed">
                  Dua reviewer independen menilai kelayakan substansi dan
                  metodologi secara objektif melalui sistem double-blind.
                </p>
              </div>

              {/* Step 4 */}
              <div className="bg-[#F4F6F9] border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2">
                <div className="w-6 h-6 bg-[#043975] text-white text-xs font-bold flex items-center justify-center rounded">
                  4
                </div>
                <h3 className="text-xs font-bold text-[#043975] leading-snug">
                  Penetapan Usulan
                </h3>
                <p className="text-[11px] text-[#52647A] leading-relaxed">
                  Rapat pleno LPPM menetapkan usulan yang disetujui didanai serta
                  penandatanganan kontrak pelaksanaan program.
                </p>
              </div>

              {/* Step 5 */}
              <div className="bg-[#F4F6F9] border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2">
                <div className="w-6 h-6 bg-[#043975] text-white text-xs font-bold flex items-center justify-center rounded">
                  5
                </div>
                <h3 className="text-xs font-bold text-[#043975] leading-snug">
                  Monitoring &amp; Evaluasi
                </h3>
                <p className="text-[11px] text-[#52647A] leading-relaxed">
                  Pengusul mengunggah laporan kemajuan berkala (50%) dan bukti
                  pelaksanaan kegiatan untuk ditinjau tim monev.
                </p>
              </div>

              {/* Step 6 */}
              <div className="bg-[#F4F6F9] border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2">
                <div className="w-6 h-6 bg-[#043975] text-white text-xs font-bold flex items-center justify-center rounded">
                  6
                </div>
                <h3 className="text-xs font-bold text-[#043975] leading-snug">
                  Pelaporan Akhir
                </h3>
                <p className="text-[11px] text-[#52647A] leading-relaxed">
                  Penyusunan laporan akhir (100%), penyerahan bukti publikasi
                  jurnal terakreditasi, atau dokumen sertifikat HKI.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

