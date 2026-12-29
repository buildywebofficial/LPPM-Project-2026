import { RoleKey } from "./auth";

export interface NavItem {
  title: string;
  href: string;
  iconName:
    | "dashboard"
    | "file-text"
    | "file-plus"
    | "clipboard-check"
    | "award"
    | "user"
    | "check-square"
    | "clock"
    | "users"
    | "newspaper"
    | "activity"
    | "bar-chart";
  badge?: number;
  exact?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const ROLE_NAVIGATION: Record<RoleKey, NavGroup[]> = {
  DOSEN: [
    {
      label: "Menu Utama",
      items: [
        { title: "Dashboard", href: "/dosen", iconName: "dashboard", exact: true },
        { title: "Daftar Usulan", href: "/dosen/proposal", iconName: "file-text" },
        { title: "Ajukan Proposal", href: "/dosen/pengajuan", iconName: "file-plus" },
        { title: "Laporan Kegiatan", href: "/dosen/laporan", iconName: "clipboard-check" },
        { title: "Luaran & HKI", href: "/dosen/luaran", iconName: "award" },
        { title: "Profil Saya", href: "/dosen/profil", iconName: "user" },
      ],
    },
  ],
  REVIEWER: [
    {
      label: "Menu Utama",
      items: [
        { title: "Dashboard", href: "/reviewer", iconName: "dashboard", exact: true },
        { title: "Tugas Review", href: "/reviewer/tugas", iconName: "file-text" },
        { title: "Riwayat Penilaian", href: "/reviewer/riwayat", iconName: "clock" },
        { title: "Profil Saya", href: "/reviewer/profil", iconName: "user" },
      ],
    },
  ],
  KAPRODI: [
    {
      label: "Menu Utama",
      items: [
        { title: "Dashboard", href: "/kaprodi", iconName: "dashboard", exact: true },
        { title: "Antrean Verifikasi", href: "/kaprodi/antrean", iconName: "check-square" },
        { title: "Riwayat Verifikasi", href: "/kaprodi/riwayat", iconName: "clock" },
        { title: "Profil Saya", href: "/kaprodi/profil", iconName: "user" },
      ],
    },
  ],
  ADMIN: [
    {
      label: "Menu Operasional",
      items: [
        { title: "Dashboard", href: "/admin", iconName: "dashboard", exact: true },
        { title: "Verifikasi Berkas", href: "/admin/verifikasi", iconName: "check-square" },
        { title: "Penugasan Reviewer", href: "/admin/penugasan", iconName: "users" },
        { title: "Monitoring Review", href: "/admin/monitoring", iconName: "clock" },
      ],
    },
    {
      label: "Tata Kelola & Terbitan",
      items: [
        { title: "Kelola Pengguna", href: "/admin/pengguna", iconName: "user" },
        { title: "Konfigurasi Formulir", href: "/admin/formulir", iconName: "clipboard-check" },
        { title: "Penerbitan Surat Tugas", href: "/admin/surat-tugas", iconName: "file-text" },
        { title: "Rekapitulasi Usulan", href: "/ketua/rekap", iconName: "bar-chart" },
        { title: "Berita & Dokumen Publik", href: "/admin/berita", iconName: "newspaper" },
      ],
    },
    {
      label: "Sistem & Akun",
      items: [
        { title: "Log Aktivitas", href: "/admin/log", iconName: "activity" },
        { title: "Profil Admin", href: "/admin/profil", iconName: "user" },
      ],
    },
  ],
  KETUA_LPPM: [
    {
      label: "Menu Eksekutif",
      items: [
        { title: "Dashboard", href: "/ketua", iconName: "dashboard", exact: true },
        { title: "Rekapitulasi Usulan", href: "/ketua/rekap", iconName: "bar-chart" },
        { title: "Profil Pimpinan", href: "/ketua/profil", iconName: "user" },
      ],
    },
  ],
};

