"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Check } from "lucide-react";
import { toast } from "sonner";
import {
  type RoleKey,
  type UserAccount,
  ROLE_CONFIGS,
  setActiveRole,
} from "@/lib/auth";
import { cn } from "@/lib/utils";

interface RoleSwitcherProps {
  currentRole: RoleKey;
  user: UserAccount | null;
  onRoleChanged?: (newRole: RoleKey) => void;
}

export function RoleSwitcher({
  currentRole,
  user,
  onRoleChanged,
}: RoleSwitcherProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Daftar roles yang dimiliki akun pengguna saat ini
  const userRoles: RoleKey[] =
    user?.roles && user.roles.length > 0
      ? user.roles
      : [currentRole];

  // Tutup dropdown saat klik di luar
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const items = containerRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
        if (!items || items.length === 0) return;
        event.preventDefault();
        const activeIdx = Array.from(items).indexOf(document.activeElement as HTMLButtonElement);
        const nextIdx =
          event.key === "ArrowDown"
            ? (activeIdx + 1) % items.length
            : (activeIdx - 1 + items.length) % items.length;
        items[nextIdx]?.focus();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectRole = (roleKey: RoleKey) => {
    if (roleKey === currentRole) {
      setIsOpen(false);
      return;
    }

    setActiveRole(roleKey);
    setIsOpen(false);

    if (onRoleChanged) {
      onRoleChanged(roleKey);
    }

    const cfg = ROLE_CONFIGS[roleKey];
    toast.success(`Beralih Peran: ${cfg.name}`, {
      description: `Mengarahkan ke ${cfg.spaceName}...`,
    });

    router.push(cfg.basePath);
  };

  const currentConfig = ROLE_CONFIGS[currentRole] || ROLE_CONFIGS.DOSEN;
  const isMultiRole = userRoles.length > 1;

  return (
    <div className="relative inline-block" ref={containerRef}>
      <button
        type="button"
        onClick={() => {
          if (isMultiRole) setIsOpen((prev) => !prev);
        }}
        disabled={!isMultiRole}
        className={cn(
          "inline-flex items-center gap-1.5 bg-white/12 border border-white/28 text-white font-montserrat text-[11px] font-semibold px-2 py-0.5 rounded transition-all",
          isMultiRole
            ? "cursor-pointer hover:bg-white/20 hover:border-white/60"
            : "cursor-default opacity-90",
          isOpen && "bg-white/25 border-white/70"
        )}
        aria-haspopup={isMultiRole ? "true" : undefined}
        aria-expanded={isOpen}
        title={
          isMultiRole
            ? "Klik untuk beralih ruang kerja (SSO)"
            : `Peran aktif: ${currentConfig.name}`
        }
      >
        <span>{currentConfig.name}</span>
        {isMultiRole && (
          <ChevronDown
            className={cn(
              "w-3 h-3 text-white transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        )}
      </button>

      {/* Dropdown Menu Multi-Role */}
      {isOpen && (
        <div
          role="menu"
          aria-label="Pilih Peran Multi-Role"
          className="absolute top-[calc(100%+8px)] left-0 w-64 bg-white border border-[#C9D3DF] rounded-2xl shadow-xl p-2 z-[250] animate-in fade-in-0 zoom-in-95 duration-150"
        >
          <div className="text-[10px] font-bold text-[#52647A] uppercase tracking-wider px-2 py-1.5 border-b border-[#E4E9F0] mb-1">
            Beralih Peran (SSO)
          </div>

          <div className="flex flex-col gap-1">
            {userRoles.map((roleKey) => {
              const cfg = ROLE_CONFIGS[roleKey];
              if (!cfg) return null;
              const isActive = roleKey === currentRole;

              return (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => handleSelectRole(roleKey)}
                  role="menuitem"
                  className={cn(
                    "w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors cursor-pointer",
                    isActive
                      ? "bg-[#F0FDF4] text-[#166534]"
                      : "hover:bg-[#EAF3FA] text-[#172B43]"
                  )}
                >
                  <div className="flex flex-col min-w-0">
                    <span
                      className={cn(
                        "text-[13px] leading-snug",
                        isActive
                          ? "font-bold text-[#166534]"
                          : "font-semibold text-[#043975]"
                      )}
                    >
                      {cfg.name}
                    </span>
                    <span className="text-[11px] text-[#52647A] leading-tight mt-0.5">
                      {cfg.sub}
                    </span>
                  </div>

                  {isActive && (
                    <Check className="w-4 h-4 text-[#166534] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

