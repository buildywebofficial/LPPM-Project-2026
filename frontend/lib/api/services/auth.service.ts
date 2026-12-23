/**
 * Authentication Service (SSO LPPM)
 * Menghubungkan client UI ke endpoint auth backend
 */

import { api } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import {
  setStoredUser,
  clearSession,
  type RoleKey,
  type UserAccount,
} from "@/lib/auth";
import type { AuthLoginResponseData } from "@/types/api";
import type { LoginFormData } from "@/lib/schemas/auth";

// Role yang dikirim backend -> role yang punya halaman di frontend.
// KETUA_STIKOM berbagi ruang /ketua dengan KETUA_LPPM; PRODI tidak punya
// halaman di frontend sehingga difilter agar RoleSwitcher tidak crash
// (ROLE_CONFIGS[role] undefined -> cfg.name melempar).
const ROLE_MAP: Record<string, RoleKey> = {
  DOSEN: "DOSEN",
  REVIEWER: "REVIEWER",
  KAPRODI: "KAPRODI",
  ADMIN: "ADMIN",
  KETUA_LPPM: "KETUA_LPPM",
  KETUA_STIKOM: "KETUA_LPPM",
  PRODI: "KAPRODI",
};

function petakanAkun(u: AuthLoginResponseData["user"]): UserAccount {
  const roles = (u.roles ?? [])
    .map((r) => ROLE_MAP[r])
    .filter((r): r is RoleKey => Boolean(r));
  return {
    nidn: u.nidn ?? "",
    nama: u.nama ?? "",
    email: u.email ?? "",
    jabatan: u.jabatan ?? "",
    prodi: u.prodi ?? u.programStudi?.nama ?? "",
    roles: roles.length ? roles : ["DOSEN"],
  };
}

export const authService = {
  /**
   * Mengirim kredensial login (NIDN & Password) ke backend API
   */
  // Login: backend menerbitkan cookie httpOnly, jadi tidak ada token di body.
  // Mengembalikan akun yang sudah dipetakan ke bentuk UserAccount UI.
  async login(credentials: LoginFormData): Promise<UserAccount> {
    const res = await api.post<AuthLoginResponseData>(
      API_ENDPOINTS.AUTH.LOGIN,
      credentials,
      { skipAuth: true }
    );

    const akun = petakanAkun(res.data.user);
    setStoredUser(akun);
    return akun;
  },

  /**
   * Mengambil data profil akun pengguna saat ini dari token sesi
   */
  async getProfile(): Promise<UserAccount> {
    const res = await api.get<AuthLoginResponseData>(API_ENDPOINTS.AUTH.ME);
    const akun = petakanAkun(res.data.user);
    setStoredUser(akun);
    return akun;
  },

  /**
   * Mengakhiri sesi pengguna di backend dan membersihkan storage lokal
   */
  async logout(): Promise<void> {
    try {
      await api.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (e) {
      console.warn("Logout request warning:", e);
    } finally {
      clearSession();
    }
  },

  /**
   * Mengubah kata sandi akun SSO
   */
  async updatePassword(payload: {
    kataSandiLama: string;
    kataSandiBaru: string;
    konfirmasiKataSandi: string;
  }): Promise<{ message: string }> {
    const res = await api.post<{ message: string }>(
      API_ENDPOINTS.AUTH.UPDATE_PASSWORD,
      payload
    );
    return res.data;
  },
};
