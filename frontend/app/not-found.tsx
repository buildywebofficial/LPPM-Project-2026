import Link from "next/link";
import { FileQuestion, Home, LogIn } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9] px-4 py-12">
      <div className="max-w-lg w-full bg-white border border-[#C9D3DF] rounded-2xl p-8 sm:p-10 shadow-xs text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#EAF3FA] border border-[#C9D3DF] flex items-center justify-center text-[#043975]">
          <FileQuestion className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#0384D6] bg-[#EAF3FA] px-3 py-1 rounded-full">
            Error 404
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#043975]">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#52647A] leading-relaxed">
            Tautan atau halaman yang Anda tuju tidak tersedia di Sistem Informasi
            LPPM STIKOM PGRI Banyuwangi.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#043975] hover:bg-[#032a57] text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Beranda Portal</span>
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F6F9] text-[#043975] border border-[#C9D3DF] font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
