"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface ProdiStat {
  kode: string;
  nama: string;
  total: number;
  penelitian: number;
  pengabdian: number;
  kkn: number;
  selesai: number;
  dalamProses: number;
  ditolak: number;
}

interface TrendBulan {
  key: string;
  label: string;
  total: number;
  selesai: number;
  dalamProses: number;
  ditolak: number;
}

interface StatistikData {
  totalUsulan: number;
  tahunAnggaran: number;
  periodeAktif: string | null;
  rincian: Array<{ label: string; jumlah: number; persen: number }>;
  ringkasan: {
    total: number;
    selesai: number;
    dalamProses: number;
    ditolak: number;
    rasioKeberhasilan: number;
    rasioPenolakan: number;
  };
  perJenis: {
    penelitian: number;
    pengabdian: number;
    kkn: number;
  };
  perProdi: ProdiStat[];
  trenBulanan: TrendBulan[];
  anggaran: {
    totalAnggaran: number;
    totalDosenTerlibat: number;
    totalLuaran: number;
  };
}

function formatRupiah(nilai: number): string {
  return `Rp ${Math.round(nilai).toLocaleString("id-ID")}`;
}

export default function AnalisisProgramPage() {
  const [data, setData] = React.useState<StatistikData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isSpinning, setIsSpinning] = React.useState(false);

  const loadStatistik = React.useCallback(async (showToast = false) => {
    try {
      const res = await fetch("/api/public/statistik", { cache: "no-store" });
      const body = await res.json();
      if (body?.status === "success" && body.data) {
        setData(body.data as StatistikData);
        if (showToast) {
          toast.success(
            `Data analitik berhasil disinkronkan dari server LPPM (${
              body.data.periodeAktif || `Tahun ${body.data.tahunAnggaran}`
            }).`
          );
        }
      } else if (showToast) {
        toast.error("Gagal memuat data statistik dari server.");
      }
    } catch {
      if (showToast) {
        toast.error("Tidak dapat terhubung ke server LPPM.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadStatistik(false);
  }, [loadStatistik]);

  const handleRefresh = async () => {
    if (isSpinning) return;
    setIsSpinning(true);
    await loadStatistik(true);
    setIsSpinning(false);
  };

  const ringkasan = data?.ringkasan ?? {
    total: 0,
    selesai: 0,
    dalamProses: 0,
    ditolak: 0,
    rasioKeberhasilan: 0,
    rasioPenolakan: 0,
  };
  const perJenis = data?.perJenis ?? { penelitian: 0, pengabdian: 0, kkn: 0 };
  const perProdi = data?.perProdi ?? [];
  const trenBulanan = data?.trenBulanan ?? [];
  const anggaran = data?.anggaran ?? {
    totalAnggaran: 0,
    totalDosenTerlibat: 0,
    totalLuaran: 0,
  };

  const total = ringkasan.total;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 1000) / 10 : 0);

  const maxProdi = Math.max(1, ...perProdi.map((p) => p.total));
  const prodiTerbanyak =
    perProdi.length > 0
      ? perProdi.reduce((best, cur) => (cur.total > best.total ? cur : best), perProdi[0])
      : null;

  const maxTrend = Math.max(1, ...trenBulanan.map((b) => b.total));
  const totalTrend = trenBulanan.reduce((sum, b) => sum + b.total, 0);
  const rataBulan = trenBulanan.length > 0 ? (totalTrend / trenBulanan.length).toFixed(2) : "0";
  const puncakBulan =
    trenBulanan.length > 0
      ? trenBulanan.reduce((best, cur) => (cur.total > best.total ? cur : best), trenBulanan[0])
      : null;

  const rentangBulan =
    trenBulanan.length >= 2
      ? `${trenBulanan[0].label} - ${trenBulanan[trenBulanan.length - 1].label}`
      : "6 Bulan Terakhir";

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
                {loading ? "…" : ringkasan.total}
              </span>
              <span className="text-xs text-[#52647A]">
                {data?.periodeAktif
                  ? `Periode aktif ${data.periodeAktif}`
                  : `Total usulan tercatat di sistem`}
              </span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52647A] mb-2">
                Lolos / Selesai
              </span>
              <span className="text-3xl sm:text-4xl font-bold text-[#176443] leading-none mb-1.5">
                {loading ? "…" : ringkasan.selesai}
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
                {loading ? "…" : ringkasan.dalamProses}
              </span>
              <span className="text-xs text-[#52647A]">
                Tahap pengajuan, verifikasi &amp; review
              </span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52647A] mb-2">
                Ditolak
              </span>
              <span className="text-3xl sm:text-4xl font-bold text-[#52647A] leading-none mb-1.5">
                {loading ? "…" : ringkasan.ditolak}
              </span>
              <span className="text-xs text-[#52647A]">
                {ringkasan.rasioPenolakan}% rasio penolakan naskah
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
              <span className="text-2xl font-bold text-[#043975]">
                {loading ? "…" : perJenis.penelitian}
              </span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#043975] mb-1">
                  Pengabdian Masyarakat
                </h3>
                <p className="text-xs text-[#52647A]">Kemitraan UMKM &amp; Desa</p>
              </div>
              <span className="text-2xl font-bold text-[#043975]">
                {loading ? "…" : perJenis.pengabdian}
              </span>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#043975] mb-1">
                  Kuliah Kerja Nyata (KKN)
                </h3>
                <p className="text-xs text-[#52647A]">Pemberdayaan Tematik</p>
              </div>
              <span className="text-2xl font-bold text-[#043975]">
                {loading ? "…" : perJenis.kkn}
              </span>
            </div>
          </div>

          {/* SUCCESS RATE CALLOUT CARD */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#043975] mb-1">
                Tingkat Keberhasilan Proposal
              </h2>
              <p className="text-xs sm:text-sm text-[#52647A] max-w-2xl leading-relaxed">
                Persentase usulan program yang telah lolos atau menuntaskan seluruh
                proses review substansi dan verifikasi luaran.
              </p>
            </div>
            <div className="flex items-baseline gap-2 shrink-0">
              <span className="text-3xl font-bold text-[#043975]">
                {ringkasan.rasioKeberhasilan}%
              </span>
              <span className="text-xs font-medium text-[#52647A]">
                · {ringkasan.selesai} dari {ringkasan.total} proposal lolos/selesai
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
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#043975]" />
                  <span>Penelitian</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0384D6]" />
                  <span>Pengabdian</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#52647A]" />
                  <span>KKN</span>
                </div>
              </div>

              {/* Bar Rows */}
              <div className="space-y-4 flex-1">
                {perProdi.length === 0 ? (
                  <p className="text-xs text-[#52647A]">
                    {loading ? "Memuat data program studi…" : "Belum ada data program studi."}
                  </p>
                ) : (
                  perProdi.map((prodi) => {
                    const pPen = prodi.total > 0 ? (prodi.penelitian / prodi.total) * 100 : 0;
                    const pPng = prodi.total > 0 ? (prodi.pengabdian / prodi.total) * 100 : 0;
                    const pKkn = prodi.total > 0 ? (prodi.kkn / prodi.total) * 100 : 0;
                    return (
                      <div key={prodi.kode} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#043975]">
                          <span>{prodi.nama}</span>
                          <span className="text-xs text-[#52647A] font-normal">
                            {prodi.total} Usulan
                          </span>
                        </div>
                        <div className="w-full h-7 bg-[#F4F6F9] border border-[#E4E9F0] rounded overflow-hidden flex">
                          {prodi.total === 0 ? (
                            <div className="w-full flex items-center justify-center text-[10px] text-[#8E9BAE]">
                              Belum ada usulan
                            </div>
                          ) : (
                            <>
                              {prodi.penelitian > 0 && (
                                <div
                                  style={{ width: `${pPen}%` }}
                                  className="bg-[#043975] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all truncate px-1"
                                  title={`Penelitian: ${prodi.penelitian} usulan`}
                                >
                                  Penelitian ({prodi.penelitian})
                                </div>
                              )}
                              {prodi.pengabdian > 0 && (
                                <div
                                  style={{ width: `${pPng}%` }}
                                  className="bg-[#0384D6] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all truncate px-1"
                                  title={`Pengabdian: ${prodi.pengabdian} usulan`}
                                >
                                  Pengabdian ({prodi.pengabdian})
                                </div>
                              )}
                              {prodi.kkn > 0 && (
                                <div
                                  style={{ width: `${pKkn}%` }}
                                  className="bg-[#52647A] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all truncate px-1"
                                  title={`KKN: ${prodi.kkn} usulan`}
                                >
                                  KKN ({prodi.kkn})
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-6 pt-3.5 border-t border-[#E4E9F0] flex items-center justify-between text-[11px] text-[#52647A]">
                <span>Skala: 0 s/d {maxProdi} usulan</span>
                <span className="font-semibold text-[#043975]">
                  {prodiTerbanyak && total > 0
                    ? `Prodi Terbanyak: ${prodiTerbanyak.nama} (${pct(prodiTerbanyak.total)}%)`
                    : "Belum ada usulan"}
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
                  <span>Penelitian ({pct(perJenis.penelitian)}%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0384D6]" />
                  <span>Pengabdian ({pct(perJenis.pengabdian)}%)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#52647A]" />
                  <span>KKN ({pct(perJenis.kkn)}%)</span>
                </div>
              </div>

              {/* Progress Rows */}
              <div className="space-y-4 flex-1">
                {/* Penelitian */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#172B43]">
                      Penelitian ({perJenis.penelitian} Proposal)
                    </span>
                    <span className="text-[#043975] font-bold">
                      {pct(perJenis.penelitian)}%
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-[#F4F6F9] rounded overflow-hidden">
                    <div
                      style={{ width: `${pct(perJenis.penelitian)}%` }}
                      className="h-full bg-[#043975] rounded transition-all"
                    />
                  </div>
                </div>

                {/* Pengabdian */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#172B43]">
                      Pengabdian Masyarakat ({perJenis.pengabdian} Proposal)
                    </span>
                    <span className="text-[#043975] font-bold">
                      {pct(perJenis.pengabdian)}%
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-[#F4F6F9] rounded overflow-hidden">
                    <div
                      style={{ width: `${pct(perJenis.pengabdian)}%` }}
                      className="h-full bg-[#0384D6] rounded transition-all"
                    />
                  </div>
                </div>

                {/* KKN */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#172B43]">
                      Kuliah Kerja Nyata ({perJenis.kkn} Proposal)
                    </span>
                    <span className="text-[#043975] font-bold">
                      {pct(perJenis.kkn)}%
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-[#F4F6F9] rounded overflow-hidden">
                    <div
                      style={{ width: `${pct(perJenis.kkn)}%` }}
                      className="h-full bg-[#52647A] rounded transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3.5 border-t border-[#E4E9F0] flex items-center justify-between text-[11px] text-[#52647A]">
                <span>Total: {total} Usulan Proposal</span>
                <span className="font-semibold text-[#043975]">
                  Sumber: Database LPPM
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
                  Grafik tren pengajuan proposal per bulan ({rentangBulan})
                </p>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 text-xs text-[#52647A] mb-5 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#176443]" />
                  <span>Lolos / Selesai</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0384D6]" />
                  <span>Dalam Proses</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#B42318]" />
                  <span>Ditolak ({ringkasan.ditolak})</span>
                </div>
              </div>

              {/* Trend Chart Vertical Bars Grid */}
              <div className="flex-1 flex flex-col justify-end">
                <div className="grid grid-cols-6 gap-2 sm:gap-3.5 items-end h-[180px] pb-2.5 border-b border-[#C9D3DF]">
                  {trenBulanan.map((b) => {
                    const hSelesai = (b.selesai / maxTrend) * 100;
                    const hProses = (b.dalamProses / maxTrend) * 100;
                    const hDitolak = (b.ditolak / maxTrend) * 100;
                    return (
                      <div
                        key={b.key}
                        className="flex flex-col items-center h-full justify-end gap-1.5"
                      >
                        <div className="w-full max-w-[44px] h-[140px] bg-[#F4F6F9] rounded overflow-hidden flex flex-col-reverse">
                          {b.selesai > 0 && (
                            <div
                              style={{ height: `${hSelesai}%` }}
                              className="w-full bg-[#176443] text-white text-[10px] font-bold flex items-center justify-center"
                              title={`${b.label}: ${b.selesai} Selesai`}
                            >
                              {b.selesai}
                            </div>
                          )}
                          {b.dalamProses > 0 && (
                            <div
                              style={{ height: `${hProses}%` }}
                              className="w-full bg-[#0384D6] text-white text-[10px] font-bold flex items-center justify-center"
                              title={`${b.label}: ${b.dalamProses} Dalam Proses`}
                            >
                              {b.dalamProses}
                            </div>
                          )}
                          {b.ditolak > 0 && (
                            <div
                              style={{ height: `${hDitolak}%` }}
                              className="w-full bg-[#B42318] text-white text-[10px] font-bold flex items-center justify-center"
                              title={`${b.label}: ${b.ditolak} Ditolak`}
                            >
                              {b.ditolak}
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-[#52647A]">
                          {b.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px] text-[#52647A]">
                <span>Rata-rata: {rataBulan} proposal / bulan</span>
                <span className="font-semibold text-[#043975]">
                  {puncakBulan && puncakBulan.total > 0
                    ? `Puncak Usulan: ${puncakBulan.label} (${puncakBulan.total} Usulan)`
                    : "Belum ada pengajuan"}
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
                  Perbandingan proposal selesai, dalam proses, dan ditolak per program studi
                </p>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 text-xs text-[#52647A] mb-5 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#176443]" />
                  <span>Lolos / Selesai</span>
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
                {perProdi.length === 0 ? (
                  <p className="text-xs text-[#52647A]">
                    {loading ? "Memuat status per program studi…" : "Belum ada data program studi."}
                  </p>
                ) : (
                  perProdi.map((prodi) => {
                    const pSel = prodi.total > 0 ? (prodi.selesai / prodi.total) * 100 : 0;
                    const pPro = prodi.total > 0 ? (prodi.dalamProses / prodi.total) * 100 : 0;
                    const pTol = prodi.total > 0 ? (prodi.ditolak / prodi.total) * 100 : 0;
                    return (
                      <div key={prodi.kode} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#043975]">
                          <span>{prodi.nama}</span>
                          <span className="text-xs text-[#52647A] font-normal">
                            {prodi.selesai} Selesai · {prodi.dalamProses} Proses
                            {prodi.ditolak > 0 ? ` · ${prodi.ditolak} Ditolak` : ""}
                          </span>
                        </div>
                        <div className="w-full h-7 bg-[#F4F6F9] border border-[#E4E9F0] rounded overflow-hidden flex">
                          {prodi.total === 0 ? (
                            <div className="w-full flex items-center justify-center text-[10px] text-[#8E9BAE]">
                              Belum ada usulan
                            </div>
                          ) : (
                            <>
                              {prodi.selesai > 0 && (
                                <div
                                  style={{ width: `${pSel}%` }}
                                  className="bg-[#176443] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all truncate px-1"
                                  title={`Selesai: ${prodi.selesai} proposal`}
                                >
                                  Selesai ({prodi.selesai})
                                </div>
                              )}
                              {prodi.dalamProses > 0 && (
                                <div
                                  style={{ width: `${pPro}%` }}
                                  className="bg-[#0384D6] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all truncate px-1"
                                  title={`Dalam Proses: ${prodi.dalamProses} proposal`}
                                >
                                  Proses ({prodi.dalamProses})
                                </div>
                              )}
                              {prodi.ditolak > 0 && (
                                <div
                                  style={{ width: `${pTol}%` }}
                                  className="bg-[#B42318] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all truncate px-1"
                                  title={`Ditolak: ${prodi.ditolak} proposal`}
                                >
                                  Ditolak ({prodi.ditolak})
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-6 pt-3.5 border-t border-[#E4E9F0] flex items-center justify-between text-[11px] text-[#52647A]">
                <span>Tingkat Penolakan: {ringkasan.rasioPenolakan}% di seluruh prodi</span>
                <span className="font-semibold text-[#176443]">
                  Lolos/Selesai: {ringkasan.rasioKeberhasilan}%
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
                {loading ? "…" : formatRupiah(anggaran.totalAnggaran)}
              </div>
              <p className="text-xs text-[#52647A]">
                Total pagu anggaran dari {total} proposal tercatat di database
              </p>
            </div>

            <div className="lg:border-l lg:border-[#E4E9F0] lg:pl-8 space-y-1">
              <div className="text-xl sm:text-2xl font-bold text-[#043975]">
                {loading ? "…" : `${anggaran.totalDosenTerlibat} Dosen`}
              </div>
              <p className="text-xs text-[#52647A] leading-relaxed">
                Dosen aktif terlibat sebagai ketua &amp; anggota tim peneliti
              </p>
            </div>

            <div className="lg:border-l lg:border-[#E4E9F0] lg:pl-8 space-y-1">
              <div className="text-xl sm:text-2xl font-bold text-[#043975]">
                {loading ? "…" : `${anggaran.totalLuaran} Luaran`}
              </div>
              <p className="text-xs text-[#52647A] leading-relaxed">
                Luaran publikasi jurnal, prosiding &amp; HKI tercatat di sistem
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
