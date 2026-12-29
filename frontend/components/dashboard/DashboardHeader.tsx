"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu } from "lucide-react";
import { type RoleKey, ROLE_CONFIGS } from "@/lib/auth";
import { ROLE_NAVIGATION } from "@/lib/navigation";

interface DashboardHeaderProps {
  currentRole: RoleKey;
  customTitle?: string;
  onOpenMenu?: () => void;
}

export function DashboardHeader({
  currentRole,
  customTitle,
  onOpenMenu,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const roleConfig = ROLE_CONFIGS[currentRole] || ROLE_CONFIGS.DOSEN;

  // Temukan nama halaman aktif dari konfigurasi navigasi
  const currentNavTitle = React.useMemo(() => {
    if (customTitle) return customTitle;

    if (pathname.startsWith("/kaprodi/verifikasi")) return "Verifikasi Usulan";
    if (pathname.startsWith("/reviewer/penilaian")) return "Penilaian Proposal";
    if (pathname.startsWith("/dosen/proposal/")) return "Detail Proposal";
    if (pathname.startsWith("/dosen/revisi")) return "Revisi Proposal";

    const navGroups = ROLE_NAVIGATION[currentRole] || [];
    for (const group of navGroups) {
      for (const item of group.items) {
        if (item.exact && pathname === item.href) return item.title;
        if (!item.exact && pathname.startsWith(item.href)) return item.title;
      }
    }
    return "Dashboard";
  }, [pathname, currentRole, customTitle]);

  return (
    <header className="h-16 bg-white border-b border-[#C9D3DF] px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-xs">
      {/* Left: Mobile Hamburger + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        {onOpenMenu && (
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Buka menu navigasi"
            className="lg:hidden w-10 h-10 -ml-1 rounded-lg flex items-center justify-center text-[#043975] hover:bg-[#EAF3FA] active:bg-[#D9EAF8] shrink-0 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs font-semibold text-[#52647A] min-w-0">
          <Link
            href={roleConfig.basePath}
            className="hidden sm:inline hover:text-[#043975] transition-colors shrink-0"
          >
            {roleConfig.spaceName}
          </Link>
          <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#C9D3DF] shrink-0" />
          <span className="text-[#043975] font-bold truncate text-sm sm:text-xs">
            {currentNavTitle}
          </span>
        </nav>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {roleConfig.actionButton && pathname !== roleConfig.actionButton.href && (
          <Link
            href={roleConfig.actionButton.href}
            className="inline-flex items-center justify-center min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-xs whitespace-nowrap"
          >
            {roleConfig.actionButton.label}
          </Link>
        )}
      </div>
    </header>
  );
}

