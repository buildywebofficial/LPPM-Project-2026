"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { type RoleKey, ROLE_CONFIGS } from "@/lib/auth";
import { ROLE_NAVIGATION } from "@/lib/navigation";

interface DashboardHeaderProps {
  currentRole: RoleKey;
  customTitle?: string;
}

export function DashboardHeader({
  currentRole,
  customTitle,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const roleConfig = ROLE_CONFIGS[currentRole] || ROLE_CONFIGS.DOSEN;

  // Temukan nama halaman aktif dari konfigurasi navigasi
  const currentNavTitle = React.useMemo(() => {
    if (customTitle) return customTitle;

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
    <header className="h-16 bg-white border-b border-[#C9D3DF] px-6 lg:px-10 flex items-center justify-between sticky top-0 z-40 shadow-xs">
      {/* Breadcrumb Group */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-[#52647A]">
        <Link
          href={roleConfig.basePath}
          className="hover:text-[#043975] transition-colors"
        >
          {roleConfig.spaceName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#C9D3DF]" />
        <span className="text-[#043975] font-bold">{currentNavTitle}</span>
      </nav>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {roleConfig.actionButton && pathname !== roleConfig.actionButton.href && (
          <Link
            href={roleConfig.actionButton.href}
            className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-xs"
          >
            {roleConfig.actionButton.label}
          </Link>
        )}
      </div>
    </header>
  );
}

