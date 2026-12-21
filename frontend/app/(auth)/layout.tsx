import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Masuk Sistem Informasi LPPM (SSO) · STIKOM PGRI Banyuwangi",
  description:
    "Autentikasi Single Sign-On (SSO) Sistem Informasi LPPM STIKOM PGRI Banyuwangi",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9]">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-[#C9D3DF] px-4 sm:px-8 py-3 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 shrink-0">
            <Image
              src="/stikom.png"
              alt="Logo STIKOM PGRI Banyuwangi"
              width={40}
              height={40}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm sm:text-base font-bold text-[#043975] leading-tight truncate group-hover:text-[#0384D6] transition-colors">
              Sistem Informasi LPPM
            </span>
            <span className="text-[11px] sm:text-xs text-[#52647A] font-medium truncate">
              STIKOM PGRI Banyuwangi
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[38px] text-xs sm:text-sm font-semibold text-[#043975] px-3 sm:px-3.5 py-2 rounded-lg border border-[#C9D3DF] bg-white hover:bg-[#EAF3FA] hover:border-[#0384D6] transition-all cursor-pointer shrink-0 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="sm:hidden">Beranda</span>
          <span className="hidden sm:inline">Kembali ke Beranda</span>
        </Link>
      </header>

      {/* Main Auth Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        {children}
      </main>

      {/* Auth Footer */}
      <footer className="text-center py-4 px-4 text-xs text-[#52647A] border-t border-[#E4E9F0] bg-white">
        <span>
          © 2026 Lembaga Penelitian dan Pengabdian kepada Masyarakat · STIKOM
          PGRI Banyuwangi
        </span>
      </footer>
    </div>
  );
}

