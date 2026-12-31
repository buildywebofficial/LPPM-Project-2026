"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  type RoleKey,
  type UserAccount,
  getStoredUser,
  getActiveRole,
  setActiveRole,
  setStoredUser,
} from "@/lib/auth";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Deteksi role awal secara deterministik berdasarkan prefix rute URL
  const inferRoleFromPath = React.useCallback((path: string): RoleKey => {
    if (path.startsWith("/reviewer")) return "REVIEWER";
    if (path.startsWith("/kaprodi")) return "KAPRODI";
    if (path.startsWith("/admin")) return "ADMIN";
    if (path.startsWith("/ketua")) return "KETUA_LPPM";
    return "DOSEN";
  }, []);

  // Awal netral (tanpa role) sampai /api/auth/me menjawab — bukan akun demo.
  const [user, setUser] = React.useState<UserAccount>({
    nidn: "",
    nama: "",
    email: "",
    jabatan: "",
    prodi: "",
    foto: null,
    roles: [],
  });
  const [profileTick, setProfileTick] = React.useState(0);
  const [activeRole, setActiveRoleState] = React.useState<RoleKey>(() =>
    inferRoleFromPath(pathname)
  );

  React.useEffect(() => {
    const onUpdated = () => setProfileTick((n) => n + 1);
    window.addEventListener("lppm:profile-updated", onUpdated);
    return () => window.removeEventListener("lppm:profile-updated", onUpdated);
  }, []);

  // Akun & role SELALU dari backend (/api/auth/me via cookie httpOnly).
  // localStorage hanya cache antar render — tanpa union role demo.
  React.useEffect(() => {
    let batal = false;
    const terapkan = (akun: UserAccount) => {
      if (batal) return;
      setUser(akun);
      setStoredUser(akun);
      const storedRole = getActiveRole();
      const pathRole = inferRoleFromPath(pathname);
      if (akun.roles.includes(pathRole)) {
        setActiveRoleState(pathRole);
        setActiveRole(pathRole);
      } else if (storedRole && akun.roles.includes(storedRole)) {
        setActiveRoleState(storedRole);
      } else {
        const firstRole = akun.roles[0] || "DOSEN";
        setActiveRoleState(firstRole);
        setActiveRole(firstRole);
      }
    };

    (async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const b = await res.json();
        const u = b?.status === "success" ? b.data?.user : null;
        if (u && Array.isArray(u.roles) && u.roles.length > 0) {
          const ROLE_NORM: Record<string, RoleKey> = {
            DOSEN: "DOSEN",
            REVIEWER: "REVIEWER",
            KAPRODI: "KAPRODI",
            PRODI: "KAPRODI",
            ADMIN: "ADMIN",
            KETUA_LPPM: "KETUA_LPPM",
            KETUA_STIKOM: "KETUA_LPPM",
          };
          const normRoles = Array.from(
            new Set(
              (u.roles as string[])
                .map((r) => ROLE_NORM[r])
                .filter((r): r is RoleKey => Boolean(r))
            )
          );
          terapkan({
            nidn: u.nidn,
            nama: u.nama,
            email: u.email ?? "",
            jabatan: u.jabatan ?? "",
            prodi: u.programStudi?.nama ?? "",
            foto: u.foto ?? null,
            roles: normRoles.length ? normRoles : ["DOSEN"],
          });
          return;
        }
      } catch { /* jatuh ke cache */ }
      // API gagal / tidak ada sesi -> pakai cache lokal (tanpa menambah role apa pun)
      const cached = getStoredUser();
      if (cached && cached.roles.length > 0) terapkan(cached);
    })();

    return () => { batal = true; };
  }, [pathname, inferRoleFromPath, profileTick]);

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Tutup drawer mobile otomatis saat berpindah halaman atau tekan Escape
  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleRoleChange = (newRole: RoleKey) => {
    setActiveRoleState(newRole);
    setActiveRole(newRole);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-[#F4F6F9] text-[#172B43] font-montserrat antialiased selection:bg-[#0384D6]/20">
      <DashboardSidebar
        currentRole={activeRole}
        user={user}
        onRoleChanged={handleRoleChange}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 w-full">
        <DashboardHeader
          currentRole={activeRole}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-[1360px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}

