/**
 * Registry Endpoint REST API Sistem Informasi LPPM STIKOM PGRI Banyuwangi
 * Backend Reference: https://github.com/kikyrestu/project-lppm-2026
 */

export const API_ENDPOINTS = {
  // Autentikasi & Akun SSO Terpadu
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    REFRESH_TOKEN: "/auth/refresh",
    SWITCH_ROLE: "/auth/switch-role",
    UPDATE_PASSWORD: "/auth/update-password",
  },

  // Portal Dosen (Usulan, Revisi, Laporan, Luaran)
  DOSEN: {
    DASHBOARD: "/dosen/dashboard",
    PROPOSALS: "/dosen/proposals",
    PROPOSAL_DETAIL: (id: string | number) => `/dosen/proposals/${id}`,
    PROPOSAL_SUBMIT: "/dosen/proposals",
    PROPOSAL_REVISION: (id: string | number) => `/dosen/proposals/${id}/revision`,
    LAPORAN: "/dosen/laporan",
    LAPORAN_UPLOAD: "/dosen/laporan/upload",
    LUARAN: "/dosen/luaran",
    LUARAN_UPLOAD: "/dosen/luaran/upload",
    PROFIL: "/dosen/profil",
  },

  // Portal Kaprodi (Telaah & Verifikasi Keilmuan Homebase)
  KAPRODI: {
    DASHBOARD: "/kaprodi/dashboard",
    PROPOSALS_PENDING: "/kaprodi/proposals/pending",
    PROPOSAL_DETAIL: (id: string | number) => `/kaprodi/proposals/${id}`,
    VERIFIKASI: (id: string | number) => `/kaprodi/proposals/${id}/verify`,
    RIWAYAT: "/kaprodi/proposals/history",
    PROFIL: "/kaprodi/profil",
  },

  // Portal Reviewer (Penugasan & Penilaian Rubrik Berbobot)
  REVIEWER: {
    DASHBOARD: "/reviewer/dashboard",
    TUGAS: "/reviewer/tugas",
    DETAIL_TUGAS: (id: string | number) => `/reviewer/tugas/${id}`,
    SUBMIT_NILAI: (id: string | number) => `/reviewer/tugas/${id}/penilaian`,
    RIWAYAT: "/reviewer/riwayat",
    PROFIL: "/reviewer/profil",
  },

  // Portal Admin LPPM (Operasional, Verifikasi Administrasi, SK, User)
  ADMIN: {
    DASHBOARD: "/admin/dashboard",
    VERIFIKASI_ADMINISTRATIF: "/admin/verifikasi",
    VERIFIKASI_ACTION: (id: string | number) => `/admin/verifikasi/${id}`,
    PENUGASAN_REVIEWER: "/admin/penugasan",
    ASSIGN_REVIEWER: (id: string | number) => `/admin/penugasan/${id}`,
    MONITORING_REVIEW: "/admin/monitoring-review",
    PLENO_ACTION: (id: string | number) => `/admin/monitoring-review/${id}/pleno`,
    SURAT_TUGAS: "/admin/surat-tugas",
    GENERATE_SURAT_TUGAS: "/admin/surat-tugas/generate",
    USERS: "/admin/users",
    FORMULIR: "/admin/formulir",
    BERITA: "/admin/berita",
    LOGS: "/admin/logs",
    PROFIL: "/admin/profil",
  },

  // Portal Ketua LPPM (Pimpinan & Eksekutif Monev)
  KETUA: {
    DASHBOARD: "/ketua/dashboard",
    REKAPITULASI: "/ketua/rekapitulasi",
    EXPORT_REKAP: "/ketua/rekapitulasi/export",
    PROFIL: "/ketua/profil",
  },

  // Portal Publik
  PUBLIC: {
    BERITA: "/public/berita",
    BERITA_DETAIL: (slug: string) => `/public/berita/${slug}`,
    DOKUMEN: "/public/dokumen",
    PENELITIAN: "/public/penelitian",
    PENGABDIAN: "/public/pengabdian",
    PUBLIKASI: "/public/publikasi",
    KKN: "/public/kkn",
    ANALISIS: "/public/analisis",
  },
} as const;
