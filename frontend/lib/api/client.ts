/**
 * Centralized API Client (Fetch Wrapper)
 * Sistem Informasi LPPM STIKOM PGRI Banyuwangi
 * Backend Reference: https://github.com/kikyrestu/project-lppm-2026
 */

import { clearSession } from "@/lib/auth";
import type { ApiResponse } from "@/types/api";

// Relatif dgn prefix /api: semua endpoint (/auth/..., /admin/...) jadi
// /api/... lalu diteruskan ke backend oleh rewrites di next.config.
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export class ApiError extends Error {
  statusCode: number;
  errors?: Record<string, string[]>;

  constructor(message: string, statusCode: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  timeoutMs?: number;
  skipAuth?: boolean;
}

/**
 * Fungsi fetch wrapper terpusat dengan Bearer JWT injection & error handling
 */
export async function apiClient<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const {
    body,
    timeoutMs = 15000,
    skipAuth = false,
    headers: customHeaders = {},
    ...restOptions
  } = options;

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  // ✅ Sesi memakai cookie httpOnly `lppm_token` (gaya backend RFC 7807),
  //    jadi tidak ada Bearer yang disisipkan — cookie dikirim oleh browser
  //    melalui credentials: "include".
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(customHeaders as Record<string, string>),
  };

  // Jangan set Content-Type jika FormData agar browser men-generate boundary multipart otomatis
  if (!isFormData && body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  // Setup timeout via AbortController
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...restOptions,
      credentials: "include",   // cookie httpOnly ikut terkirim
      headers,
      body: isFormData
        ? (body as FormData)
        : body !== undefined
        ? JSON.stringify(body)
        : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Auto logout & redirect jika sesi kadaluarsa (401 Unauthorized)
    if (response.status === 401 && typeof window !== "undefined") {
      clearSession();
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = `/login?expired=true&redirect=${encodeURIComponent(
          window.location.pathname
        )}`;
      }
    }

    // ✅ Parsing kontrak backend (RFC 7807 — gaya STYLE-DOSEN §3):
    //    sukses -> { status: "success", data, meta }
    //    gagal  -> { type, title, status, detail, errors }
    type BentukBackend = {
      status?: string;
      data?: T;
      meta?: unknown;
      type?: string;
      title?: string;
      detail?: string;
      status_code?: never;
      errors?: Record<string, string[]>;
      // kompatibilitas bentuk lama, jangan-jangan dipakai
      success?: boolean;
      message?: string;
    };

    let json: BentukBackend;
    try {
      json = (await response.json()) as BentukBackend;
    } catch {
      throw new ApiError(
        `Server mengembalikan respon tidak valid (Status ${response.status})`,
        response.status
      );
    }

    if (json.status === "success" && response.ok) {
      return {
        success: true,
        message: "",
        data: json.data as T,
        meta: json.meta as ApiResponse<T>["meta"],
      };
    }

    if (json.success === true && response.ok) {
      // Bentuk lama (bila suatu saat backend memakainya)
      return json as unknown as ApiResponse<T>;
    }

    throw new ApiError(
      json.detail ||
        json.message ||
        `Permintaan gagal dengan kode status ${response.status}`,
      response.status,
      json.errors
    );
  } catch (error: unknown) {
    clearTimeout(timeoutId);

    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError(
        "Koneksi ke server LPPM melebihi batas waktu (Timeout 15 detik)",
        408
      );
    }

    const message =
      error instanceof Error ? error.message : "Terjadi kendala jaringan";
    throw new ApiError(`Koneksi API gagal: ${message}`, 0);
  }
}

/**
 * Helper method praktis: api.get, api.post, api.put, api.delete, api.upload
 */
export const api = {
  get: <T>(endpoint: string, options?: Omit<ApiRequestOptions, "body">) =>
    apiClient<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, body?: unknown, options?: Omit<ApiRequestOptions, "body">) =>
    apiClient<T>(endpoint, { ...options, method: "POST", body }),

  put: <T>(endpoint: string, body?: unknown, options?: Omit<ApiRequestOptions, "body">) =>
    apiClient<T>(endpoint, { ...options, method: "PUT", body }),

  patch: <T>(endpoint: string, body?: unknown, options?: Omit<ApiRequestOptions, "body">) =>
    apiClient<T>(endpoint, { ...options, method: "PATCH", body }),

  delete: <T>(endpoint: string, options?: Omit<ApiRequestOptions, "body">) =>
    apiClient<T>(endpoint, { ...options, method: "DELETE" }),

  upload: <T>(endpoint: string, formData: FormData, options?: Omit<ApiRequestOptions, "body">) =>
    apiClient<T>(endpoint, { ...options, method: "POST", body: formData }),
};
