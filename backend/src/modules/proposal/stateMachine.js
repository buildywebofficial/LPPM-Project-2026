// src/modules/proposal/stateMachine.js
// Peta transisi status proposal — alur resmi LPPM:
// Dosen (submit) -> Admin (verif berkas) -> Kaprodi (verif keilmuan) -> Admin pilih Reviewer -> Reviewer menilai.
// Modul ini disengaja bebas-Prisma supaya bisa diuji murni tanpa database.

export const S = {
  DRAFT: 'DRAFT',
  MENUNGGU_ADMIN: 'MENUNGGU_VERIFIKASI_ADMIN',
  MENUNGGU_KAPRODI: 'MENUNGGU_VERIFIKASI_KAPRODI',
  PERLU_REVISI: 'PERLU_REVISI',
  MENUNGGU_REVIEW: 'MENUNGGU_REVIEW',
  PERLU_KEPUTUSAN: 'PERLU_KEPUTUSAN',
  MENUNGGU_SK_ST: 'MENUNGGU_SK_ST',
  LOLOS: 'LOLOS',
  DITOLAK: 'DITOLAK',
  SELESAI: 'SELESAI',
};

/**
 * daftar transisi sah: dari -> [ke, ...]
 * Setiap transisi memuat role yang boleh memicunya.
 */
const TRANSISI = {
  // Tahap 1: Pengusul mengirim proposal (DRAFT / PERLU_REVISI) -> masuk ke Admin LPPM dulu.
  [S.DRAFT]: {
    [S.MENUNGGU_ADMIN]: ['DOSEN', 'KAPRODI', 'ADMIN'],
  },
  [S.PERLU_REVISI]: {
    [S.MENUNGGU_ADMIN]: ['DOSEN', 'KAPRODI', 'ADMIN'],
  },
  // Tahap 2: Admin LPPM memverifikasi kelengkapan berkas/administrasi -> teruskan ke Kaprodi.
  [S.MENUNGGU_ADMIN]: {
    [S.MENUNGGU_KAPRODI]: ['ADMIN'],             // setuju -> lanjut ke Kaprodi
    [S.PERLU_REVISI]: ['ADMIN'],                 // minta revisi ke Dosen
    [S.DITOLAK]: ['ADMIN'],                      // tolak
  },
  // Tahap 3: Kaprodi prodi terkait memverifikasi kesesuaian keilmuan -> siap ditugaskan Reviewer oleh Admin.
  [S.MENUNGGU_KAPRODI]: {
    [S.MENUNGGU_REVIEW]: ['KAPRODI', 'PRODI', 'ADMIN'],  // setuju -> Admin memilih 2 Reviewer
    [S.PERLU_REVISI]: ['KAPRODI', 'PRODI', 'ADMIN'],
    [S.DITOLAK]: ['KAPRODI', 'PRODI', 'ADMIN'],
  },
  // Tahap 4 & 5: Admin memilih 2 Reviewer -> Reviewer melihat & menilai (M3).
  // Hasil tie-breaker menentukan status akhir penilaian:
  //   TERIMA+TERIMA -> LOLOS · ada REVISI -> PERLU_REVISI · TERIMA+TOLAK -> PERLU_KEPUTUSAN · TOLAK+TOLAK -> DITOLAK
  [S.MENUNGGU_REVIEW]: {
    [S.PERLU_KEPUTUSAN]: ['ADMIN', 'REVIEWER'],
    [S.LOLOS]: ['ADMIN', 'REVIEWER'],
    [S.PERLU_REVISI]: ['ADMIN', 'REVIEWER'],
    [S.DITOLAK]: ['ADMIN', 'REVIEWER'],
  },
  [S.PERLU_KEPUTUSAN]: {
    [S.MENUNGGU_SK_ST]: ['ADMIN'],               // lolos, menunggu penerbitan
    [S.LOLOS]: ['ADMIN'],
    [S.DITOLAK]: ['ADMIN'],
  },
  [S.MENUNGGU_SK_ST]: {
    [S.SELESAI]: ['ADMIN'],                      // SK/ST terbit
  },
};

// Status akhir: tidak boleh bergerak lagi.
const AKHIR = new Set([S.LOLOS, S.DITOLAK, S.SELESAI]);

/**
 * Periksa apakah transisi diizinkan.
 * @returns {{boleh: boolean, alasan?: string}}
 */
export function cekTransisi({ dari, ke, roles = [] }) {
  if (!dari) return { boleh: false, alasan: 'Status proposal tidak ditemukan.' };
  if (!ke) return { boleh: false, alasan: 'Status tujuan wajib diisi.' };
  if (dari === ke) {
    return { boleh: false, alasan: `Proposal sudah berstatus ${dari}.` };
  }
  if (AKHIR.has(dari)) {
    return { boleh: false, alasan: `Status ${dari} bersifat akhir dan tidak dapat diubah.` };
  }
  const pilihan = TRANSISI[dari];
  if (!pilihan) {
    return { boleh: false, alasan: `Tidak ada transisi keluar dari status ${dari}.` };
  }
  const roleDiizinkan = pilihan[ke];
  if (!roleDiizinkan) {
    return {
      boleh: false,
      alasan: `Transisi ${dari} -> ${ke} tidak sah. Pilihan yang diizinkan: ${Object.keys(pilihan).join(', ')}.`,
    };
  }
  if (!roles.some((r) => roleDiizinkan.includes(r))) {
    return { boleh: false, alasan: `Perubahan ini khusus role: ${roleDiizinkan.join(', ')}.` };
  }
  return { boleh: true };
}

// Status yang masih boleh diedit isinya oleh pengusul (di luar status akhir).
export const STATUS_DAPAT_DIEDIT = new Set([S.DRAFT, S.PERLU_REVISI]);

// Status yang sudah mengunci proposal: anggota & isi tidak boleh diubah.
export const STATUS_TERKUNCI = (s) => !STATUS_DAPAT_DIEDIT.has(s);

// Ringkasan untuk ditampilkan di peta status.
export function daftarTransisi() {
  const out = [];
  for (const [dari, pilihan] of Object.entries(TRANSISI)) {
    for (const [ke, role] of Object.entries(pilihan)) {
      out.push({ dari, ke, role });
    }
  }
  return out;
}
