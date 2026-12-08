  "use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProgramItem {
  title: string;
  desc: string;
  href: string;
}

const PROGRAM_ITEMS: ProgramItem[] = [
  {
    title: "Program Penelitian",
    desc: "Skema penelitian dasar, terapan & kolaboratif",
    href: "/penelitian",
  },
  {
    title: "Pengabdian Masyarakat",
    desc: "Kemitraan UMKM & transformasi desa",
    href: "/pengabdian",
  },
  {
    title: "Kuliah Kerja Nyata (KKN)",
    desc: "Pemberdayaan tematik mahasiswa di desa",
    href: "/kkn",
  },
  {
    title: "Statistik & Analisis Kegiatan",
    desc: "Visualisasi data dan analitik proposal real-time",
    href: "/analisis",
  },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isProgramActive = PROGRAM_ITEMS.some((item) => pathname === item.href);

  return (
    <>
      {/* 1. Utility Announcement Bar */}
      <aside
        className="w-full bg-white border-b border-[#E4E9F0] text-[11px] text-[#52647A] h-[34px] hidden sm:block"
        aria-label="Informasi Status Portal"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 h-full flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span>
              Lembaga Penelitian dan Pengabdian kepada Masyarakat (LPPM)
            </span>
          </div>
          <div className="flex items-center gap-4 text-[#52647A]">
            <span>Tahun Anggaran 2026</span>
            <span>|</span>
            <a
              href="mailto:lppm@stikompgri-bwi.ac.id"
              className="flex items-center gap-1.5 hover:text-[#043975] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>lppm@stikompgri-bwi.ac.id</span>
            </a>
          </div>
        </div>
      </aside>

      {/* 2. Main Portal Header & Navigation */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#C9D3DF] shadow-[0_1px_2px_0_rgba(12,12,13,0.05)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 h-[76px] flex justify-between items-center">
          {/* Brand Logo & Title */}
          <Link
            href="/"
            className="flex items-center gap-3.5 no-underline shrink-0"
          >
            <div className="relative w-11 h-11 shrink-0">
              <Image
                src="/stikom.png"
                alt="Logo STIKOM PGRI Banyuwangi"
                width={44}
                height={44}
                className="object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold text-[#043975] leading-tight">
                Sistem Informasi LPPM
              </span>
              <span className="text-[11px] text-[#52647A] font-medium hidden md:block">
                Lembaga Penelitian dan Pengabdian kepada Masyarakat STIKOM PGRI
                Banyuwangi
              </span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Navigasi Utama Portal"
          >
            <Link
              href="/"
              className={cn(
                "text-[13px] font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap",
                pathname === "/"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
              )}
            >
              Beranda
            </Link>

            <Link
              href="/profil"
              className={cn(
                "text-[13px] font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap",
                pathname === "/profil"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
              )}
            >
              Profil LPPM
            </Link>

            {/* Program Dropdown */}
            <div className="relative inline-flex items-center" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-1.5 text-[13px] font-semibold px-3.5 py-2 rounded-lg transition-colors cursor-pointer",
                  dropdownOpen || isProgramActive
                    ? "text-[#043975] bg-[#EAF3FA]"
                    : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
                )}
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <span>Info Program</span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform duration-200",
                    dropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute top-[calc(100%+6px)] left-0 min-w-[300px] bg-white border border-[#C9D3DF] rounded-2xl shadow-[0_4px_12px_0_rgba(4,57,117,0.12)] p-2 flex flex-col gap-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                  role="menu"
                >
                  {PROGRAM_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDropdownOpen(false)}
                      className={cn(
                        "flex flex-col gap-0.5 p-2.5 rounded-lg transition-colors no-underline",
                        pathname === item.href
                          ? "bg-[#EAF3FA]"
                          : "hover:bg-[#EAF3FA]"
                      )}
                      role="menuitem"
                    >
                      <span className="text-[13px] font-semibold text-[#043975] leading-snug">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-[#52647A] font-medium leading-normal">
                        {item.desc}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/berita"
              className={cn(
                "text-[13px] font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap",
                pathname === "/berita"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
              )}
            >
              Berita & Pengumuman
            </Link>

            <Link
              href="/publikasi"
              className={cn(
                "text-[13px] font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap",
                pathname === "/publikasi"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
              )}
            >
              Publikasi
            </Link>

            <Link
              href="/dokumen"
              className={cn(
                "text-[13px] font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap",
                pathname === "/dokumen"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
              )}
            >
              Dokumen
            </Link>
          </nav>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA] rounded-lg transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            className="lg:hidden border-t border-[#E4E9F0] bg-white px-4 py-3 flex flex-col gap-1 shadow-md"
            aria-label="Navigasi Mobile"
          >
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "text-[13px] font-semibold px-3 py-2 rounded-lg",
                pathname === "/"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:bg-[#EAF3FA]"
              )}
            >
              Beranda
            </Link>
            <Link
              href="/profil"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "text-[13px] font-semibold px-3 py-2 rounded-lg",
                pathname === "/profil"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:bg-[#EAF3FA]"
              )}
            >
              Profil LPPM
            </Link>

            <div className="py-1">
              <span className="text-[11px] font-bold text-[#8E9BAE] uppercase tracking-wider px-3">
                Program Kegiatan
              </span>
              <div className="pl-2 mt-1 flex flex-col gap-0.5">
                {PROGRAM_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-[13px] font-medium text-[#52647A] hover:text-[#043975] px-3 py-1.5 rounded-lg hover:bg-[#EAF3FA]"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/berita"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "text-[13px] font-semibold px-3 py-2 rounded-lg",
                pathname === "/berita"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:bg-[#EAF3FA]"
              )}
            >
              Berita & Pengumuman
            </Link>
            <Link
              href="/publikasi"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "text-[13px] font-semibold px-3 py-2 rounded-lg",
                pathname === "/publikasi"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:bg-[#EAF3FA]"
              )}
            >
              Publikasi
            </Link>
            <Link
              href="/dokumen"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "text-[13px] font-semibold px-3 py-2 rounded-lg",
                pathname === "/dokumen"
                  ? "text-[#043975] bg-[#EAF3FA]"
                  : "text-[#52647A] hover:bg-[#EAF3FA]"
              )}
            >
              Dokumen
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}

