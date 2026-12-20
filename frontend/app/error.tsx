"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[LPPM ErrorBoundary]", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#F4F6F9] px-4 py-12">
      <div className="max-w-lg w-full bg-white border border-[#C9D3DF] rounded-2xl p-8 shadow-xs text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] flex items-center justify-center text-[#B42318]">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#B42318] bg-[#FEF3F2] px-3 py-1 rounded-full">
            Terjadi Gangguan Sistem
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#043975]">
            Halaman Gagal Dimuat
          </h1>
          <p className="text-sm text-[#52647A] leading-relaxed">
            Mohon maaf, terjadi kesalahan tak terduga saat memuat halaman ini.
            Anda dapat mencoba memuat ulang atau kembali ke beranda LPPM.
          </p>
        </div>

        {error?.digest && (
          <div className="bg-[#F4F6F9] border border-[#E4E9F0] rounded-lg px-3.5 py-2 text-xs text-[#52647A] font-mono">
            Kode Referensi: <span className="font-semibold text-[#043975]">{error.digest}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#043975] hover:bg-[#032a57] text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Coba Lagi</span>
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F6F9] text-[#043975] border border-[#C9D3DF] font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
