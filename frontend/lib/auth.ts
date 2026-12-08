"use client";

export type RoleKey = "DOSEN" | "REVIEWER" | "KAPRODI" | "ADMIN" | "KETUA_LPPM";

export interface UserAccount {
  nidn: string;
  nama: string;
  email: string;
  jabatan: string;
  prodi: string;
  roles: RoleKey[];
}

export interface RoleMetadata {
  key: RoleKey;
  name: string;
  sub: string;
  basePath: string;
  spaceName: string;
  actionButton?: {
    label: string;
    href: string;
  };
}

export const ROLE_CONFIGS: Record<RoleKey, RoleMetadata> = {
  DOSEN: {
    key: "DOSEN",
    name: "Dosen",
    sub: "Pengusul Riset & Abdimas",
    basePath: "/dosen",
    spaceName: "Ruang Dosen",
    actionButton: {
      label: "+ Ajukan Usulan Baru",
      href: "/dosen/pengajuan",
    },
  },
  REVIEWER: {
    key: "REVIEWER",
    name: "Reviewer",
    sub: "Penilai Usulan Proposal",
    basePath: "/reviewer",
    spaceName: "Ruang Reviewer",
    actionButton: {
      label: "Buka Antrean Review",
      href: "/reviewer/tugas",
    },
  },
  KAPRODI: {
    key: "KAPRODI",
    name: "Kaprodi",
    sub: "Verifikasi Keilmuan Prodi",
    basePath: "/kaprodi",
    spaceName: "Ruang Kaprodi",
    actionButton: {
      label: "Cek Antrean Masuk",
      href: "/kaprodi/antrean",
    },
  },
  ADMIN: {
    key: "ADMIN",
    name: "Admin LPPM",
    sub: "Tata Kelola & Penerbitan SK",
    basePath: "/admin",
    spaceName: "Ruang Admin LPPM",
    actionButton: {
      label: "Verifikasi Berkas Baru",
      href: "/admin/verifikasi",
    },
  },
  KETUA_LPPM: {
    key: "KETUA_LPPM",
    name: "Ketua LPPM",
    sub: "Pimpinan & Monev Eksekutif",
    basePath: "/ketua",
    spaceName: "Ruang Pimpinan",
    actionButton: {
      label: "Rekapitulasi Usulan",
      href: "/ketua/rekap",
    },
  },
};

const STORAGE_KEY_USER = "lppm_user_account";
const STORAGE_KEY_ROLE = "lppm_active_role";
const STORAGE_KEY_TOKEN = "lppm_auth_token";
const STORAGE_KEY_REFRESH = "lppm_refresh_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(STORAGE_KEY_TOKEN);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string, refreshToken?: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_TOKEN, token);
    if (refreshToken) {
      localStorage.setItem(STORAGE_KEY_REFRESH, refreshToken);
    }
  } catch (e) {
    console.warn("Gagal menyimpan auth token:", e);
  }
}

export function removeAuthToken(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    localStorage.removeItem(STORAGE_KEY_REFRESH);
  } catch (e) {
    console.warn("Gagal menghapus auth token:", e);
  }
}

export function getStoredUser(): UserAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (!raw) return null;
    return JSON.parse(raw) as UserAccount;
  } catch (e) {
    console.warn("Gagal membaca data akun lokal:", e);
    return null;
  }
}

export function setStoredUser(user: UserAccount): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  } catch (e) {
    console.warn("Gagal menyimpan data akun lokal:", e);
  }
}

export function getActiveRole(): RoleKey | null {
  if (typeof window === "undefined") return null;
  try {
    const role = localStorage.getItem(STORAGE_KEY_ROLE) as RoleKey | null;
    if (role && ROLE_CONFIGS[role]) {
      return role;
    }
    return null;
  } catch (e) {
    console.warn("Gagal membaca role aktif:", e);
    return null;
  }
}

export function setActiveRole(role: RoleKey): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_ROLE, role);
  } catch (e) {
    console.warn("Gagal menyimpan role aktif:", e);
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_ROLE);
    removeAuthToken();
  } catch (e) {
    console.warn("Gagal menghapus sesi akun:", e);
  }
}

export function hasRoleAccess(user: UserAccount | null, role: RoleKey): boolean {
  if (!user || !user.roles) return false;
  return user.roles.includes(role);
}

// Fallback demo user jika pengguna langsung mengakses dashboard tanpa login
export const DEMO_FALLBACK_USER: UserAccount = {
  nidn: "0714087101",
  nama: "Dr. Bambang Irawan, M.Kom.",
  email: "bambang.irawan@stikombanyuwangi.ac.id",
  jabatan: "Ketua Program Studi S1 Teknik Informatika",
  prodi: "S1 Teknik Informatika",
  roles: ["DOSEN", "REVIEWER", "KAPRODI", "ADMIN", "KETUA_LPPM"],
};

