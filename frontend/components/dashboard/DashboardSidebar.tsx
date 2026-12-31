"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  FilePlus2,
  ClipboardCheck,
  Award,
  User,
  CheckSquare,
  Clock,
  Users,
  Newspaper,
  Activity,
  BarChart3,
  Globe,
  LogOut,
  X,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import {
  type RoleKey,
  type UserAccount,
  ROLE_CONFIGS,
  clearSession,
} from "@/lib/auth";
import { ROLE_NAVIGATION, type NavItem } from "@/lib/navigation";
import { RoleSwitcher } from "./RoleSwitcher";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  currentRole: RoleKey;
  user: UserAccount | null;
  onRoleChanged?: (newRole: RoleKey) => void;
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function DashboardSidebar({
  currentRole,
  user,
  onRoleChanged,
  mobileOpen = false,
  onClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutModal, setShowLogoutModal] = React.useState(false);
  const [fotoError, setFotoError] = React.useState(false);

  React.useEffect(() => {
    setFotoError(false);
  }, [user?.foto]);

  React.useEffect(() => {
    if (!showLogoutModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowLogoutModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showLogoutModal]);

  const navGroups = ROLE_NAVIGATION[currentRole] || ROLE_NAVIGATION.DOSEN;
  const roleConfig = ROLE_CONFIGS[currentRole] || ROLE_CONFIGS.DOSEN;

  const handleLogout = async () => {
    setShowLogoutModal(false);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        toast.warning("Gagal Menghapus Sesi Server", {
          description: "Sesi lokal dibersihkan. Tutup tab browser untuk keamanan.",
        });
      }
    } catch {
      toast.warning("Gagal Menghapus Sesi Server", {
        description: "Koneksi bermasalah. Tutup tab browser bila memakai perangkat bersama.",
      });
    }
    clearSession();
    toast.info("Sesi Telah Diakhiri", {
      description: "Anda telah keluar dari sistem LPPM STIKOM Banyuwangi.",
    });
    router.push("/login");
  };

  const renderNavIcon = (name: NavItem["iconName"]) => {
    const iconClass = "w-[18px] h-[18px] shrink-0";
    switch (name) {
      case "dashboard":
        return <LayoutDashboard className={iconClass} />;
      case "file-text":
        return <FileText className={iconClass} />;
      case "file-plus":
        return <FilePlus2 className={iconClass} />;
      case "clipboard-check":
        return <ClipboardCheck className={iconClass} />;
      case "award":
        return <Award className={iconClass} />;
      case "user":
        return <User className={iconClass} />;
      case "check-square":
        return <CheckSquare className={iconClass} />;
      case "clock":
        return <Clock className={iconClass} />;
      case "users":
        return <Users className={iconClass} />;
      case "newspaper":
        return <Newspaper className={iconClass} />;
      case "activity":
        return <Activity className={iconClass} />;
      case "bar-chart":
        return <BarChart3 className={iconClass} />;
      default:
        return <FileText className={iconClass} />;
    }
  };

  return (
    <>
      {/* Backdrop overlay khusus mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "w-[260px] bg-[#043975] text-white flex flex-col shrink-0 h-dvh border-r border-white/12 z-50 select-none transition-transform duration-200 ease-out",
          "fixed inset-y-0 left-0 lg:sticky lg:top-0 lg:translate-x-0",
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        )}
        aria-label={`Navigasi ${roleConfig.spaceName}`}
      >
        {/* Brand & Role Switcher Header */}
        <div className="border-b border-white/12 relative">
          <div className="p-4 sm:px-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href={roleConfig.basePath}
                onClick={onClose}
                className="flex items-center gap-3 shrink-0"
                title="Dashboard LPPM STIKOM"
              >
                <div className="w-10 h-10 bg-white p-0.5 rounded-lg shrink-0 flex items-center justify-center shadow-xs">
                  <Image
                    src="/stikom.png"
                    alt="Logo STIKOM PGRI Banyuwangi"
                    width={36}
                    height={36}
                    className="object-contain"
                  />
                </div>
              </Link>

              <div className="flex flex-col min-w-0">
                <span className="text-[15px] font-bold text-white leading-tight">
                  LPPM STIKOM
                </span>
                <div className="mt-1">
                  <RoleSwitcher
                    currentRole={currentRole}
                    user={user}
                    onRoleChanged={onRoleChanged}
                  />
                </div>
              </div>
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup menu navigasi"
                className="lg:hidden w-11 h-11 rounded-lg flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 sm:px-5 bg-black/15 border-b border-white/8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#CBD5E1] flex items-center justify-center shrink-0 overflow-hidden text-[#475569] font-bold text-sm shadow-inner">
            {user?.foto && !fotoError ? (
              <img
                src={user.foto}
                alt={user.nama || "Foto profil"}
                width={40}
                height={40}
                className="w-full h-full object-cover"
                onError={() => setFotoError(true)}
              />
            ) : user?.nama ? (
              user.nama
                .split(" ")
                .filter((part) => !part.includes("."))
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "ST"
            ) : (
              <User className="w-5 h-5 text-[#475569]" />
            )}
          </div>
          <div className="flex flex-col overflow-hidden min-w-0">
            <span
              className="text-[13px] font-semibold text-white truncate leading-snug"
              title={user?.nama || "Civitas STIKOM"}
            >
              {user?.nama || "Civitas STIKOM"}
            </span>
            <span
              className="text-[11px] text-white/70 truncate leading-tight mt-0.5"
              title={`NIDN: ${user?.nidn || "-"} · ${user?.prodi || "LPPM"}`}
            >
              NIDN: {user?.nidn || "-"} · {user?.prodi || "LPPM"}
            </span>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="p-3 sm:px-3 flex flex-col gap-1 flex-1 overflow-y-auto">
          {navGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="flex flex-col gap-1 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9D3DF] px-3 py-1.5">
                {group.label}
              </span>
              {group.items.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(item.href + "/");

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[42px] rounded-lg text-[13px] font-medium transition-all group",
                      isActive
                        ? "bg-[#026AA7] text-white font-semibold shadow-xs"
                        : "text-[#EAF3FA] hover:bg-white/8 hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {renderNavIcon(item.iconName)}
                      <span className="truncate">{item.title}</span>
                    </div>

                    {typeof item.badge === "number" && (
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-bold leading-none shrink-0",
                          isActive
                            ? "bg-white text-[#043975]"
                            : "bg-[#FFBF1B] text-[#043975]"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-white/12 flex flex-col gap-1 shrink-0 bg-[#043975]">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-medium text-[#EAF3FA] hover:bg-white/8 hover:text-white transition-all"
            title="Buka Portal Informasi Publik LPPM di tab baru"
          >
            <Globe className="w-[18px] h-[18px] shrink-0" />
            <span>Portal Publik</span>
          </Link>

          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-medium text-[#FCA5A5] hover:bg-red-500/15 hover:text-white transition-all cursor-pointer text-left"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Modal Konfirmasi Logout */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 bg-[#043975]/50 backdrop-blur-xs flex items-center justify-center z-[1000] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in-0 zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="logout-modal-title" className="text-[17px] font-bold text-[#043975] leading-snug">
                    Konfirmasi Keluar
                  </h3>
                  <p className="text-[12px] text-[#52647A]">
                    Sistem LPPM STIKOM PGRI Banyuwangi
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setShowLogoutModal(false)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[14px] text-[#172B43] leading-relaxed mb-6">
              Apakah Anda yakin ingin mengakhiri sesi ruang kerja saat ini? Anda
              harus masuk kembali untuk mengakses berkas dan data usulan.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 border border-[#C9D3DF] text-[#172B43] text-[13px] font-semibold rounded-lg hover:bg-[#F4F6F9] transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white text-[13px] font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-xs cursor-pointer"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

