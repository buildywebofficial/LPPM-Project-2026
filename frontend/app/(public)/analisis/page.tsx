"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw, Info } from "lucide-react";
import { toast } from "sonner";

interface StatistikRincian {
  label: string;
  jumlah: number;
  persen: number;
}

interface StatistikPublik {
  totalUsulan: number;
  tahunAnggaran: number;
  rincian: StatistikRincian[];
}

export default function AnalisisProgramPage() {
  const [isSpinning, setIsSpinning] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [statistik, setStatistik] = React.useState<StatistikPublik>({
    totalUsulan: 0,
    tahunAnggaran: new Date().getFullYear(),
    rincian: [],
  });

  const muatStatistik = React.useCallback(async (tampilkanNotif = false) => {
    setIsSpinning(true);
    try {
      const res = await fetch("/api/public/statistik", { cache: "no-store" });
      const body = await res.json();
      if (res.ok && body?.status === "success" && body.data) {
        setStatistik(body.data as StatistikPublik);
        if (tampilkanNotif) {
          toast.success(
            `Data analitik diperbarui dari server (T.A. ${body.data.tahunAnggaran ?? new Date().getFullYear()}).`
          );
        }
      } else if (tampilkanNotif) {
        toast.error(body?.detail || body?.message || "Gagal memperbarui statistik.");
      }
    } catch {
      if (tampilkanNotif) {
        toast.error("Tidak dapat terhubung ke server LPPM.");
      }
    } finally {
      setIsSpinning(false);
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void muatStatistik(false);
  }, [muatStatistik]);

  const handleRefresh = () => {
    if (isSpinning) return;
    void muatStatistik(true);
  };

  const warnaBar = ["#043975", "#0384D6", "#52647A"];
  const skemaDominan = React.useMemo(() => {
    if (statistik.rincian.length === 0 || statistik.totalUsulan === 0) return null;
    return statistik.rincian.reduce((best, cur) =>
      cur.jumlah > best.jumlah ? cur : best
    );
  }, [statistik]);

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
          {/* 4 PRIMARY METRIC CARDS (Live from GET /api/public/statistik) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52647A] mb-2">
                Total Proposal
              </span>
              <span className="text-3xl sm:text-4xl font-bold text-[#043975] leading-none mb-1.5">
                {loading ? "—" : statistik.totalUsulan}
              </span>
              <span className="text-xs text-[#52647A]">
                Proposal tercatat periode {statistik.tahunAnggaran}
              </span>
            </div>

            {statistik.rincian.map((item, idx) => (
              <div
                key={item.label}
                className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs hover:border-[#0384D6] hover:shadow-sm transition-all flex flex-col"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52647A] mb-2">
                  {item.label}
                </span>
                <span
                  className="text-3xl sm:text-4xl font-bold leading-none mb-1.5"
                  style={{ color: warnaBar[idx] ?? "#043975" }}
                >
                  {loading ? "—" : item.jumlah}
                </span>
                <span className="text-xs text-[#52647A]">
                  {item.persen}% dari total usulan
                </span>
              </div>
            ))}
          </div>

          {/* CALLOUT RINGKASAN DOMINASI SKEMA */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#043975] mb-1">
                Ringkasan Distribusi Skema Tridharma
              </h2>
              <p className="text-xs sm:text-sm text-[#52647A] max-w-2xl leading-relaxed">
                Proporsi agregat usulan kegiatan penelitian, pengabdian masyarakat,
                dan KKN yang tercatat pada basis data LPPM Tahun Anggaran{" "}
                {statistik.tahunAnggaran}.
              </p>
            </div>
            <div className="flex items-baseline gap-2 shrink-0">
              {skemaDominan ? (
                <>
                  <span className="text-3xl font-bold text-[#043975]">
                    {skemaDominan.persen}%
                  </span>
                  <span className="text-xs font-medium text-[#52647A]">
                    · {skemaDominan.label} ({skemaDominan.jumlah} dari{" "}
                    {statistik.totalUsulan} proposal)
                  </span>
                </>
              ) : (
                <span className="text-sm font-medium text-[#52647A]">
                  {loading ? "Memuat..." : "Belum ada usulan tercatat"}
                </span>
              )}
            </div>
          </div>

          {/* DISTRIBUSI JENIS KEGIATAN */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col">
            <div className="mb-5">
              <h3 className="text-base font-bold text-[#043975] leading-snug">
                Distribusi Jenis Kegiatan
              </h3>
              <p className="text-xs text-[#52647A] mt-1">
                Persebaran proposal berdasarkan skema Tridharma (data agregat publik)
              </p>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-xs text-[#52647A] mb-5 flex-wrap">
              {statistik.rincian.map((item, idx) => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-xs"
                    style={{ backgroundColor: warnaBar[idx] ?? "#043975" }}
                  />
                  <span>
                    {item.label} ({item.persen}%)
                  </span>
                </div>
              ))}
            </div>

            {/* Progress Rows */}
            <div className="space-y-4 flex-1">
              {statistik.rincian.map((item, idx) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#172B43]">
                      {item.label} ({item.jumlah} Proposal)
                    </span>
                    <span className="text-[#043975] font-bold">
                      {item.persen}%
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-[#F4F6F9] rounded overflow-hidden">
                    <div
                      className="h-full rounded transition-all duration-500"
                      style={{
                        width: `${item.persen}%`,
                        backgroundColor: warnaBar[idx] ?? "#043975",
                      }}
                    />
                  </div>
                </div>
              ))}
              {!loading && statistik.rincian.length === 0 && (
                <p className="text-sm text-[#52647A] py-4 text-center">
                  Data distribusi skema belum tersedia.
                </p>
              )}
            </div>

            <div className="mt-6 pt-3.5 border-t border-[#E4E9F0] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52647A]">
              <span>Total: {statistik.totalUsulan} Usulan Proposal</span>
              <span className="font-semibold text-[#043975]">
                Tahun Anggaran {statistik.tahunAnggaran}
              </span>
            </div>
          </div>

          {/* INFO CAKUPAN DATA PUBLIK */}
          <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 text-xs sm:text-sm text-[#172B43]">
            <Info className="w-5 h-5 text-[#043975] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-[#043975]">
                Cakupan Data Statistik Publik
              </p>
              <p className="text-[#52647A] leading-relaxed">
                Sesuai kebijakan privasi data di portal publik (
                <code className="text-[#043975]">GET /api/public/statistik</code>),
                halaman ini hanya menampilkan angka agregat total dan rincian per skema
                kegiatan. Rincian per program studi, tren bulanan, pagu anggaran, dan
                data pengusul hanya tersedia pada dasbor terautentikasi atau bila API
                agregat tambahan diaktifkan oleh tim backend.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

