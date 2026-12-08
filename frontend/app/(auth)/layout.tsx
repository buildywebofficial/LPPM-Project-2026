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
      <header className="bg-white border-b border-[#C9D3DF] px-6 sm:px-8 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 shrink-0">
            <Image
              src="/stikom.png"
              alt="Logo STIKOM PGRI Banyuwangi"
              width={40}
              height={40}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold text-[#043975] leading-tight group-hover:text-[#0384D6] transition-colors">
              Sistem Informasi LPPM
            </span>
            <span className="text-xs text-[#52647A] font-medium">
              STIKOM PGRI Banyuwangi
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#043975] px-3.5 py-2 rounded border border-[#C9D3DF] bg-white hover:bg-[#EAF3FA] hover:border-[#0384D6] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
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

