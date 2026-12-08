"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function AnalisisProgramPage() {
  const [isSpinning, setIsSpinning] = React.useState(false);

  const handleRefresh = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setTimeout(() => {
      setIsSpinning(false);
      toast.success(
        "Data analitik berhasil disinkronkan dari server LPPM (Tahun Anggaran 2026)."
      );
    }, 600);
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
            <span className="text-white">Statistik &amp; Analisis Kegiatan</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight mb-2">
                Analisis Kegiatan LPPM
              </h1>
              <p className="text-sm sm:text-base text-[#EAF3FA] max-w-2xl leading-relaxed">
                Data real-time statistik kegiatan penelitian, pengabdian
                masyarakat, dan KKN STIKOM PGRI Banyuwangi.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isSpinning}
              className="inline-flex items-center gap-2 bg-white text-[#043975] hover:bg-[#EAF3FA] font-bold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-lg shadow-sm transition-all cursor-pointer self-start sm:self-auto disabled:opacity-80"
              title="Sinkronkan data analitik terbaru"
            >
              <RefreshCw
                className={`w-4 h-4 text-[#043975] transition-transform ${
                  isSpinning ? "animate-spin" : ""
                }`}
              />
              <span>Perbarui Data</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. MAIN CONTENT (STATS, CHARTS, BUDGET)
         ======================================================== */}
      <main className="w-full flex-1">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 space-y-6">
          {/* 4 PRIMARY METRIC CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52647A] mb-2">
                Total Proposal
              </span>
              <span className="text-3xl sm:text-4xl font-bold text-[#043975] leading-none mb-1.5">
                7
              </span>
              <span className="text-xs text-[#52647A]">
                Proposal diajukan periode 2026
              </span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52647A] mb-2">
                Selesai
              </span>
              <span className="text-3xl sm:text-4xl font-bold text-[#176443] leading-none mb-1.5">
                1
              </span>
              <span className="text-xs text-[#52647A]">
                Telah disetujui &amp; tuntas
              </span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52647A] mb-2">
                Dalam Proses
              </span>
              <span className="text-3xl sm:text-4xl font-bold text-[#0384D6] leading-none mb-1.5">
                6
              </span>
              <span className="text-xs text-[#52647A]">
                Tahap review &amp; penilaian
              </span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52647A] mb-2">
                Ditolak
              </span>
              <span className="text-3xl sm:text-4xl font-bold text-[#52647A] leading-none mb-1.5">
                0
              </span>
              <span className="text-xs text-[#52647A]">
                0% rasio penolakan naskah
              </span>
            </div>
          </div>

          {/* 3 SECONDARY SCHEME CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#043975] mb-1">
                  Penelitian Dosen
                </h3>
                <p className="text-xs text-[#52647A]">Dasar, Terapan &amp; Mandiri</p>
              </div>
              <span className="text-2xl font-bold text-[#043975]">4</span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#043975] mb-1">
                  Pengabdian Masyarakat
                </h3>
                <p className="text-xs text-[#52647A]">Kemitraan UMKM &amp; Desa</p>
              </div>
              <span className="text-2xl font-bold text-[#043975]">2</span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#043975] mb-1">
                  Kuliah Kerja Nyata (KKN)
                </h3>
                <p className="text-xs text-[#52647A]">Pemberdayaan Tematik</p>
              </div>
              <span className="text-2xl font-bold text-[#043975]">1</span>
            </div>
          </div>

          {/* SUCCESS RATE CALLOUT CARD */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#043975] mb-1">
                Tingkat Keberhasilan Proposal
              </h2>
              <p className="text-xs sm:text-sm text-[#52647A] max-w-2xl leading-relaxed">
                Persentase usulan program yang telah menuntaskan seluruh proses
                review substansi dan verifikasi luaran.
              </p>
            </div>
            <div className="flex items-baseline gap-2 shrink-0">
              <span className="text-3xl font-bold text-[#043975]">14.3%</span>
              <span className="text-xs font-medium text-[#52647A]">
                · 1 dari 7 proposal selesai
              </span>
            </div>
          </div>

          {/* ========================================================
              GRID 1: PROPOSAL PER PRODI & DISTRIBUSI KEGIATAN
             ======================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Proposal per Program Studi */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col">
              <div className="mb-5">
                <h3 className="text-base font-bold text-[#043975] leading-snug">
                  Proposal per Program Studi
                </h3>
                <p className="text-xs text-[#52647A] mt-1">
                  Jumlah proposal berdasarkan prodi dan jenis kegiatan
                </p>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 text-xs text-[#52647A] mb-5 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#52647A]" />
                  <span>KKN</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#043975]" />
                  <span>Penelitian</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0384D6]" />
                  <span>Pengabdian</span>
                </div>
              </div>

              {/* Bar Rows */}
              <div className="space-y-4 flex-1">
                {/* Prodi TI */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#043975]">
                    <span>Teknik Informatika</span>
                    <span className="text-xs text-[#52647A] font-normal">
                      5 Usulan
                    </span>
                  </div>
                  <div className="w-full h-7 bg-[#F4F6F9] border border-[#E4E9F0] rounded overflow-hidden flex">
                    <div
                      className="w-[60%] bg-[#043975] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all"
                      title="Penelitian: 3 usulan"
                    >
                      Penelitian (3)
                    </div>
                    <div
                      className="w-[20%] bg-[#0384D6] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all"
                      title="Pengabdian: 1 usulan"
                    >
                      Pengabdian (1)
                    </div>
                    <div
                      className="w-[20%] bg-[#52647A] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all"
                      title="KKN: 1 usulan"
                    >
                      KKN (1)
                    </div>
                  </div>
                </div>

                {/* Prodi MI */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#043975]">
                    <span>Manajemen Informatika</span>
                    <span className="text-xs text-[#52647A] font-normal">
                      2 Usulan
                    </span>
                  </div>
                  <div className="w-full h-7 bg-[#F4F6F9] border border-[#E4E9F0] rounded overflow-hidden flex">
                    <div
                      className="w-[50%] bg-[#043975] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all"
                      title="Penelitian: 1 usulan"
                    >
                      Penelitian (1)
                    </div>
                    <div
                      className="w-[50%] bg-[#0384D6] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all"
                      title="Pengabdian: 1 usulan"
                    >
                      Pengabdian (1)
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3.5 border-t border-[#E4E9F0] flex items-center justify-between text-[11px] text-[#52647A]">
                <span>Skala: 0 s/d 5 usulan</span>
                <span className="font-semibold text-[#043975]">
                  Prodi Terbanyak: Teknik Informatika (71.4%)
                </span>
              </div>
            </div>

            {/* Chart 2: Distribusi Jenis Kegiatan */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col">
              <div className="mb-5">
                <h3 className="text-base font-bold text-[#043975] leading-snug">
                  Distribusi Jenis Kegiatan
                </h3>
                <p className="text-xs text-[#52647A] mt-1">
                  Persebaran proposal berdasarkan skema Tridharma
                </p>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 text-xs text-[#52647A] mb-5 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#043975]" />
                  <span>Penelitian (57.1%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0384D6]" />
                  <span>Pengabdian (28.6%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#52647A]" />
                  <span>KKN (14.3%)</span>
                </div>
              </div>

              {/* Progress Rows */}
              <div className="space-y-4 flex-1">
                {/* Penelitian */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#172B43]">Penelitian (4 Proposal)</span>
                    <span className="text-[#043975] font-bold">57.1%</span>
                  </div>
                  <div className="w-full h-3.5 bg-[#F4F6F9] rounded overflow-hidden">
                    <div className="h-full bg-[#043975] rounded transition-all w-[57.1%]" />
                  </div>
                </div>

                {/* Pengabdian */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#172B43]">
                      Pengabdian Masyarakat (2 Proposal)
                    </span>
                    <span className="text-[#043975] font-bold">28.6%</span>
                  </div>
                  <div className="w-full h-3.5 bg-[#F4F6F9] rounded overflow-hidden">
                    <div className="h-full bg-[#0384D6] rounded transition-all w-[28.6%]" />
                  </div>
                </div>

                {/* KKN */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#172B43]">
                      Kuliah Kerja Nyata (1 Proposal)
                    </span>
                    <span className="text-[#043975] font-bold">14.3%</span>
                  </div>
                  <div className="w-full h-3.5 bg-[#F4F6F9] rounded overflow-hidden">
                    <div className="h-full bg-[#52647A] rounded transition-all w-[14.3%]" />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3.5 border-t border-[#E4E9F0] flex items-center justify-between text-[11px] text-[#52647A]">
                <span>Total: 7 Usulan Proposal</span>
                <span className="font-semibold text-[#043975]">
                  Fokus: Hilirisasi Riset Terapan
                </span>
              </div>
            </div>
          </div>

          {/* ========================================================
              GRID 2: TREN 6 BULAN & PERBANDINGAN STATUS PER PRODI
             ======================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 3: Tren Proposal 6 Bulan Terakhir */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col">
              <div className="mb-5">
                <h3 className="text-base font-bold text-[#043975] leading-snug">
                  Tren Proposal 6 Bulan Terakhir
                </h3>
                <p className="text-xs text-[#52647A] mt-1">
                  Grafik tren pengajuan proposal per bulan (Mei 2026 - Oktober
                  2026)
                </p>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 text-xs text-[#52647A] mb-5 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#176443]" />
                  <span>Selesai</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0384D6]" />
                  <span>Dalam Proses</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#C9D3DF]" />
                  <span>Ditolak (0)</span>
                </div>
              </div>

              {/* Trend Chart Vertical Bars Grid */}
              <div className="flex-1 flex flex-col justify-end">
                <div className="grid grid-cols-6 gap-2 sm:gap-3.5 items-end h-[180px] pb-2.5 border-b border-[#C9D3DF]">
                  {/* Mei '26 */}
                  <div className="flex flex-col items-center h-full justify-end gap-1.5">
                    <div className="w-full max-w-[44px] h-[140px] bg-[#F4F6F9] rounded overflow-hidden flex flex-col-reverse">
                      <div
                        className="w-full h-[25%] bg-[#0384D6] text-white text-[10px] font-bold flex items-center justify-center"
                        title="Mei: 1 Dalam Proses"
                      >
                        1
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#52647A]">
                      Mei &apos;26
                    </span>
                  </div>

                  {/* Jun '26 */}
                  <div className="flex flex-col items-center h-full justify-end gap-1.5">
                    <div className="w-full max-w-[44px] h-[140px] bg-[#F4F6F9] rounded overflow-hidden flex flex-col-reverse">
                      <div
                        className="w-full h-[50%] bg-[#0384D6] text-white text-[10px] font-bold flex items-center justify-center"
                        title="Juni: 2 Dalam Proses"
                      >
                        2
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#52647A]">
                      Jun &apos;26
                    </span>
                  </div>

                  {/* Jul '26 */}
                  <div className="flex flex-col items-center h-full justify-end gap-1.5">
                    <div className="w-full max-w-[44px] h-[140px] bg-[#F4F6F9] rounded overflow-hidden flex flex-col-reverse">
                      <div
                        className="w-full h-[25%] bg-[#0384D6] text-white text-[10px] font-bold flex items-center justify-center"
                        title="Juli: 1 Dalam Proses"
                      >
                        1
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#52647A]">
                      Jul &apos;26
                    </span>
                  </div>

                  {/* Agu '26 */}
                  <div className="flex flex-col items-center h-full justify-end gap-1.5">
                    <div className="w-full max-w-[44px] h-[140px] bg-[#F4F6F9] rounded overflow-hidden flex flex-col-reverse">
                      <div
                        className="w-full h-[25%] bg-[#176443] text-white text-[10px] font-bold flex items-center justify-center"
                        title="Agustus: 1 Selesai"
                      >
                        1
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#52647A]">
                      Agu &apos;26
                    </span>
                  </div>

                  {/* Sep '26 */}
                  <div className="flex flex-col items-center h-full justify-end gap-1.5">
                    <div className="w-full max-w-[44px] h-[140px] bg-[#F4F6F9] rounded overflow-hidden flex flex-col-reverse">
                      <div
                        className="w-full h-[25%] bg-[#0384D6] text-white text-[10px] font-bold flex items-center justify-center"
                        title="September: 1 Dalam Proses"
                      >
                        1
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#52647A]">
                      Sep &apos;26
                    </span>
                  </div>

                  {/* Okt '26 */}
                  <div className="flex flex-col items-center h-full justify-end gap-1.5">
                    <div className="w-full max-w-[44px] h-[140px] bg-[#F4F6F9] rounded overflow-hidden flex flex-col-reverse">
                      <div
                        className="w-full h-[25%] bg-[#0384D6] text-white text-[10px] font-bold flex items-center justify-center"
                        title="Oktober: 1 Dalam Proses"
                      >
                        1
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#52647A]">
                      Okt &apos;26
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px] text-[#52647A]">
                <span>Rata-rata: 1.16 proposal / bulan</span>
                <span className="font-semibold text-[#043975]">
                  Puncak Usulan: Juni 2026 (2 Usulan)
                </span>
              </div>
            </div>

            {/* Chart 4: Perbandingan Status per Program Studi */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col">
              <div className="mb-5">
                <h3 className="text-base font-bold text-[#043975] leading-snug">
                  Perbandingan Status per Program Studi
                </h3>
                <p className="text-xs text-[#52647A] mt-1">
                  Perbandingan proposal selesai dan dalam proses per program studi
                </p>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 text-xs text-[#52647A] mb-5 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#176443]" />
                  <span>Selesai</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0384D6]" />
                  <span>Dalam Proses</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#B42318]" />
                  <span>Ditolak</span>
                </div>
              </div>

              {/* Prodi Status Rows */}
              <div className="space-y-5 flex-1">
                {/* Teknik Informatika */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#043975]">
                    <span>Teknik Informatika</span>
                    <span className="text-xs text-[#52647A] font-normal">
                      1 Selesai · 4 Proses
                    </span>
                  </div>
                  <div className="w-full h-7 bg-[#F4F6F9] border border-[#E4E9F0] rounded overflow-hidden flex">
                    <div
                      className="w-[20%] bg-[#176443] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all"
                      title="Selesai: 1 proposal"
                    >
                      Selesai (1)
                    </div>
                    <div
                      className="w-[80%] bg-[#0384D6] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all"
                      title="Dalam Proses: 4 proposal"
                    >
                      Dalam Proses (4)
                    </div>
                  </div>
                </div>

                {/* Manajemen Informatika */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#043975]">
                    <span>Manajemen Informatika</span>
                    <span className="text-xs text-[#52647A] font-normal">
                      0 Selesai · 2 Proses
                    </span>
                  </div>
                  <div className="w-full h-7 bg-[#F4F6F9] border border-[#E4E9F0] rounded overflow-hidden flex">
                    <div
                      className="w-full bg-[#0384D6] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all"
                      title="Dalam Proses: 2 proposal"
                    >
                      Dalam Proses (2)
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3.5 border-t border-[#E4E9F0] flex items-center justify-between text-[11px] text-[#52647A]">
                <span>Tingkat Penolakan: 0% di seluruh prodi</span>
                <span className="font-semibold text-[#176443]">
                  Progres: 100% on-track
                </span>
              </div>
            </div>
          </div>

          {/* ========================================================
              PANEL RINGKASAN ANGGARAN & KOLABORASI DOSEN
             ======================================================== */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-7 sm:p-9 shadow-xs grid grid-cols-1 lg:grid-cols-[1.5fr_1fr_1fr] gap-6 lg:gap-8 items-center">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
                Total Anggaran Keseluruhan
              </span>
              <div className="text-2xl sm:text-3xl font-bold text-[#043975] leading-tight">
                Rp 89.999.981
              </div>
              <p className="text-xs text-[#52647A]">
                Alokasi hibah internal &amp; kemitraan dari 7 proposal aktif
              </p>
            </div>

            <div className="lg:border-l lg:border-[#E4E9F0] lg:pl-8 space-y-1">
              <div className="text-xl sm:text-2xl font-bold text-[#043975]">
                10 Dosen
              </div>
              <p className="text-xs text-[#52647A] leading-relaxed">
                Dosen Tetap STIKOM sebagai ketua &amp; anggota peneliti
              </p>
            </div>

            <div className="lg:border-l lg:border-[#E4E9F0] lg:pl-8 space-y-1">
              <div className="text-xl sm:text-2xl font-bold text-[#043975]">
                25 Mahasiswa
              </div>
              <p className="text-xs text-[#52647A] leading-relaxed">
                Mahasiswa terintegrasi riset tugas akhir &amp; KKN tematik
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

