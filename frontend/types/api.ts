/**
 * Standar Kontrak Respon REST API LPPM STIKOM PGRI Banyuwangi
 * Mengikuti arsitektur type-safe Zod & TypeScript
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
  meta?: ApiPaginationMeta;
}

export interface ApiPaginationMeta {
  currentPage: number;
  perPage: number;
  total: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
  statusCode?: number;
}

// ✅ Bentuk data login backend RFC 7807: cookie httpOnly, jadi TIDAK ada
//    token di body. `user` datang apa adanya dari /api/auth/login.
export interface AuthLoginResponseData {
  message?: string;
  user: {
    id?: string;
    nidn: string;
    nama: string;
    email?: string;
    jabatan?: string;
    prodi?: string;
    programStudi?: { kode?: string; nama?: string } | null;
    roles: string[];
  };
}
