"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  ShieldCheck,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Edit3,
  X,
  Upload,
  CheckCircle2,
} from "lucide-react";
import {
  DEFAULT_REVIEWER_PROFIL,
  type ReviewerProfilData,
} from "@/lib/data/reviewer-profil-data";
import {
  reviewerProfilSchema,
  gantiPasswordSchema,
  type ReviewerProfilFormValues,
  type GantiPasswordFormValues,
} from "@/lib/schemas/profil";

const LABEL_ROLE: Record<string, string> = {
  ADMIN: "Admin LPPM",
  DOSEN: "Dosen",
  KAPRODI: "Kaprodi",
  PRODI: "Staf Prodi",
  REVIEWER: "Reviewer",
  KETUA_LPPM: "Ketua LPPM",
  KETUA_STIKOM: "Ketua STIKOM",
};

const LABEL_STATUS: Record<string, string> = {
  AKTIF: "Aktif",
  NONAKTIF: "Nonaktif",
};

export function ProfilReviewerView() {
  const [profileData, setProfileData] = React.useState<ReviewerProfilData>(
    DEFAULT_REVIEWER_PROFIL
  );
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  // Data asli dari backend (/api/auth/me)
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const r = await fetch("/api/auth/me");
        const b = await r.json().catch(() => null);
        const u = b?.data?.user;
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !u) {
          setErrorMsg(b?.detail || `Gagal memuat profil (status ${r.status}).`);
          return;
        }
        setProfileData((prev) => ({
          ...prev,
          nama: u.nama ?? "",
          nidn: u.nidn ?? "",
          jabatan: "—",
          prodi: u.programStudi?.nama ?? "—",
          email: u.email ?? "",
          noHp: u.noHp ?? "",
          homebase: u.programStudi?.nama ?? "",
          avatar: u.foto ?? null,
          statusDosen: u.status ? (LABEL_STATUS[String(u.status)] ?? String(u.status)) : "—",
          roles: Array.isArray(u.roles) ? u.roles.map((rk: string) => LABEL_ROLE[rk] ?? rk) : [],
          kepakaran: "—",
        }));
        setAvatarPreview(u.foto ?? null);
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server saat memuat profil.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadKey]);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(
    profileData.avatar
  );

  // State Modal
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isEditModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsEditModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isEditModalOpen]);

  // State Password Form Toggle
  const [showOldPass, setShowOldPass] = React.useState(false);
  const [showNewPass, setShowNewPass] = React.useState(false);
  const [showConfirmPass, setShowConfirmPass] = React.useState(false);

  // Toast feedback state
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Form: Edit Profil
  const {
    register: registerProfil,
    handleSubmit: handleSubmitProfil,
    setValue: setValueProfil,
    reset: resetProfil,
    formState: { errors: errorsProfil },
  } = useForm<ReviewerProfilFormValues>({
    resolver: zodResolver(reviewerProfilSchema),
    defaultValues: {
      nama: profileData.nama,
      nidn: profileData.nidn,
      prodi: profileData.prodi,
      jabatan: profileData.jabatan,
      email: profileData.email,
      noHp: profileData.noHp,
      avatar: profileData.avatar,
    },
  });

  // Form: Ganti Password
  const {
    register: registerPass,
    handleSubmit: handleSubmitPass,
    reset: resetPass,
    formState: { errors: errorsPass, isSubmitting: isSubmittingPass },
  } = useForm<GantiPasswordFormValues>({
    resolver: zodResolver(gantiPasswordSchema),
    defaultValues: {
      passwordLama: "",
      passwordBaru: "",
      konfirmasiPassword: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast("Ukuran file foto maksimal 2 MB.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showToast("Format file harus berupa JPG, PNG, atau WEBP.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setAvatarPreview(result);
      setValueProfil("avatar", result, { shouldDirty: true });
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setAvatarPreview(null);
    setValueProfil("avatar", null, { shouldDirty: true });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openEditModal = () => {
    resetProfil({
      nama: profileData.nama,
      nidn: profileData.nidn,
      prodi: profileData.prodi,
      jabatan: profileData.jabatan,
      email: profileData.email,
      noHp: profileData.noHp,
      avatar: profileData.avatar,
    });
    setAvatarPreview(profileData.avatar);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
  };

  const onSubmitProfil = async (data: ReviewerProfilFormValues) => {
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: data.email.trim(),
          noHp: data.noHp.trim(),
          foto: avatarPreview,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || body?.status !== "success") {
        showToast(body?.detail ?? `Gagal memperbarui profil (status ${res.status}).`);
        return;
      }
      const u = body?.data?.user;
      const savedFoto = u?.foto ?? avatarPreview ?? null;
      setProfileData((prev) => ({
        ...prev,
        email: u?.email ?? data.email.trim(),
        noHp: u?.noHp ?? data.noHp.trim(),
        avatar: savedFoto,
      }));
      setAvatarPreview(savedFoto);
      window.dispatchEvent(new Event("lppm:profile-updated"));
      setIsEditModalOpen(false);
      showToast("Profil Reviewer berhasil disimpan ke database.");
    } catch {
      showToast("Gagal terhubung ke server saat menyimpan profil.");
    }
  };

  const onSubmitPass = async (data: GantiPasswordFormValues) => {
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          passwordLama: data.passwordLama,
          passwordBaru: data.passwordBaru,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body?.status !== "success") {
        showToast(body?.detail || "Kata sandi saat ini tidak sesuai.");
        return;
      }
      resetPass();
      showToast("Kata sandi akun SSO LPPM berhasil diperbarui.");
    } catch {
      showToast("Gagal terhubung ke server untuk memperbarui kata sandi.");
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-20 font-montserrat max-w-[1200px] mx-auto w-full">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#52647A] mb-1">
            <Link
              href="/reviewer"
              className="hover:text-[#043975] transition-colors"
            >
              Ruang Reviewer
            </Link>
            <span>/</span>
            <span className="text-[#043975]">Profil Saya</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
            Profil Saya
          </h1>
          <p className="text-[13px] text-[#52647A] mt-0.5">
            Informasi identitas reviewer homebase{" "}
            <strong className="text-[#172B43]">{profileData.homebase}</strong>{" "}
            dan pengaturan keamanan akun SSO.
          </p>
        </div>

        <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
          <button
            type="button"
            onClick={openEditModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-[#EAF3FA] border border-[#043975] text-[#043975] text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-2xs"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profil Reviewer</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-[#FEE4E2] border border-[#FDA29B] rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#B42318]">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="px-3 py-1 rounded bg-white border border-[#FDA29B] font-semibold cursor-pointer hover:bg-[#FEF3F2]"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Hero Card Profil Reviewer (All-in-One SSO Card) */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col md:flex-row items-center md:items-start gap-6">
        {/* Avatar Bulat Besar */}
        <div className="relative shrink-0">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-[#C9D3DF] shadow-xs flex items-center justify-center bg-[#E2E8F0]">
            {profileData.avatar ? (
              <img
                src={profileData.avatar}
                alt={profileData.nama}
                width={112}
                height={112}
                className="w-full h-full object-cover"
              />
            ) : (
              <svg
                viewBox="0 0 96 96"
                width="100%"
                height="100%"
                fill="none"
                aria-hidden="true"
              >
                <rect width="96" height="96" fill="#E2E8F0" />
                <circle cx="48" cy="37" r="16" fill="#94A3B8" />
                <path
                  d="M48 58 C32 58 16 70 8 96 L88 96 C80 70 64 58 48 58 Z"
                  fill="#94A3B8"
                />
              </svg>
            )}
          </div>
        </div>

        {/* Data Identitas */}
        <div className="flex-1 flex flex-col gap-2.5 text-center md:text-left min-w-0 w-full">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#043975] leading-tight">
              {profileData.nama}
            </h2>
            <div className="text-[13px] text-[#52647A] font-medium mt-1">
              Dosen Tetap Program Studi {profileData.prodi} · Homebase{" "}
              {profileData.homebase}
            </div>
          </div>

          <div className="text-[13px] text-[#172B43]">
            <strong className="text-[#043975] font-bold">
              {profileData.jabatan}
            </strong>{" "}
            · <span className="text-[#52647A]">NIDN {profileData.nidn}</span>
          </div>

          {/* Status & Peran SSO (Clean Typography - Tanpa Pill Badges) */}
          <div className="text-[12px] text-[#52647A]">
            Status:{" "}
            <span className="text-[#176443] font-semibold">
              {profileData.statusDosen || "Aktif Mengajar & Riset"}
            </span>{" "}
            · Peran:{" "}
            <span className="text-[#043975] font-semibold">
              {(
                profileData.roles || [
                  "Dosen Pengusul",
                  "Kaprodi TI",
                  "Reviewer Ahli",
                ]
              ).join(", ")}
            </span>
          </div>

          <div className="pt-3 border-t border-[#E4E9F0] grid grid-cols-1 sm:grid-cols-3 gap-4 mt-1">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
                Email Institusi
              </span>
              <span className="text-[13px] font-medium text-[#172B43] break-all">
                {profileData.email}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
                No. WhatsApp / Telepon
              </span>
              <span className="text-[13px] font-medium text-[#172B43]">
                {profileData.noHp}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
                Bidang Kepakaran
              </span>
              <span className="text-[13px] font-medium text-[#043975]">
                {profileData.kepakaran}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Form Ganti Password & Informasi Akun */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom 1-2: Form Ganti Password */}
        <div className="lg:col-span-2 bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EAF3FA] flex items-center justify-center text-[#043975]">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#043975]">
                    Keamanan Akun SSO & Ganti Kata Sandi
                  </h3>
                  <p className="text-[11px] text-[#52647A]">
                    Kata sandi ini digunakan bersama untuk seluruh hak akses portal LPPM
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmitPass(onSubmitPass)}
              className="flex flex-col gap-4 pt-1"
            >
              {/* Password Lama */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="passwordLama"
                  className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                >
                  Kata Sandi Saat Ini <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="passwordLama"
                    type={showOldPass ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi lama Anda"
                    suppressHydrationWarning
                    {...registerPass("passwordLama")}
                    className={`w-full px-3.5 py-2.5 text-xs rounded-lg border bg-[#F8FAFD] focus:bg-white text-[#172B43] outline-none transition-all pr-10 ${
                      errorsPass.passwordLama
                        ? "border-red-500 focus:border-red-500 ring-1 ring-red-500/20"
                        : "border-[#C9D3DF] focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6]/20"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPass(!showOldPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52647A] hover:text-[#043975] transition-colors p-1"
                    aria-label={showOldPass ? "Sembunyikan password" : "Lihat password"}
                  >
                    {showOldPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errorsPass.passwordLama && (
                  <span className="text-[11px] text-red-500 font-medium">
                    {errorsPass.passwordLama.message}
                  </span>
                )}
              </div>

              {/* Password Baru & Konfirmasi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Password Baru */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="passwordBaru"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    Kata Sandi Baru <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="passwordBaru"
                      type={showNewPass ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Minimal 8 karakter (huruf kapital & angka)"
                      suppressHydrationWarning
                      {...registerPass("passwordBaru")}
                      className={`w-full px-3.5 py-2.5 text-xs rounded-lg border bg-[#F8FAFD] focus:bg-white text-[#172B43] outline-none transition-all pr-10 ${
                        errorsPass.passwordBaru
                          ? "border-red-500 focus:border-red-500 ring-1 ring-red-500/20"
                          : "border-[#C9D3DF] focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6]/20"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52647A] hover:text-[#043975] transition-colors p-1"
                      aria-label={showNewPass ? "Sembunyikan password baru" : "Lihat password baru"}
                    >
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errorsPass.passwordBaru && (
                    <span className="text-[11px] text-red-500 font-medium">
                      {errorsPass.passwordBaru.message}
                    </span>
                  )}
                </div>

                {/* Konfirmasi Password */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="konfirmasiPassword"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    Konfirmasi Sandi Baru <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="konfirmasiPassword"
                      type={showConfirmPass ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Ketik ulang kata sandi baru"
                      suppressHydrationWarning
                      {...registerPass("konfirmasiPassword")}
                      className={`w-full px-3.5 py-2.5 text-xs rounded-lg border bg-[#F8FAFD] focus:bg-white text-[#172B43] outline-none transition-all pr-10 ${
                        errorsPass.konfirmasiPassword
                          ? "border-red-500 focus:border-red-500 ring-1 ring-red-500/20"
                          : "border-[#C9D3DF] focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6]/20"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52647A] hover:text-[#043975] transition-colors p-1"
                      aria-label={showConfirmPass ? "Sembunyikan konfirmasi password" : "Lihat konfirmasi password"}
                    >
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errorsPass.konfirmasiPassword && (
                    <span className="text-[11px] text-red-500 font-medium">
                      {errorsPass.konfirmasiPassword.message}
                    </span>
                  )}
                </div>
              </div>

              {/* Requirement Helper */}
              <div className="bg-[#F8FAFD] border border-[#E4E9F0] rounded-lg p-3 text-[11px] text-[#52647A] flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-[#043975] mt-0.5 shrink-0" />
                <span>
                  Kata sandi baru minimal 8 karakter, wajib memiliki huruf kapital (A-Z) dan kombinasi angka (0-9).
                </span>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingPass}
                  className="px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-60"
                >
                  {isSubmittingPass ? "Menyimpan..." : "Perbarui Kata Sandi"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Kolom 3: Kartu Otoritas Kepegawaian & SK Reviewer */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-2.5 border-b border-[#E4E9F0] pb-3">
              <div className="w-8 h-8 rounded-lg bg-[#EAF5EF] flex items-center justify-center text-[#166534]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-[#043975]">
                  Otoritas Data Kepegawaian
                </h3>
                <p className="text-[11px] text-[#52647A]">
                  Sinkronisasi Master SK Institusi
                </p>
              </div>
            </div>

            <p className="text-[12px] text-[#52647A] leading-relaxed">
              Berdasarkan kebijakan data SSO LPPM STIKOM PGRI Banyuwangi, informasi resmi seperti{" "}
              <strong>Nama Lengkap, NIDN, Jabatan Fungsional, dan Homebase Prodi</strong> bersumber langsung dari SK Kepegawaian Kampus.
            </p>

            <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-3 text-[11px] text-[#043975] leading-relaxed flex flex-col gap-1">
              <span className="font-bold">Ketentuan Pemutakhiran:</span>
              <span>
                Jika terdapat kekeliruan gelar atau perubahan SK jabatan struktural/fungsional, silakan hubungi bagian Tata Usaha LPPM STIKOM Banyuwangi.
              </span>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#E4E9F0] flex items-center justify-between text-[11px] text-[#52647A]">
            <span>Hak Akses Terverifikasi</span>
            <span className="font-bold text-[#166534]">LPPM STIKOM SSO</span>
          </div>
        </div>
      </div>

      {/* Modal Edit Profil Reviewer */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profil-reviewer-title"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-xl w-full p-6 sm:p-7 shadow-xl space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <div>
                <h3 id="edit-profil-reviewer-title" className="text-base font-bold text-[#043975]">
                  Edit Profil Reviewer
                </h3>
                <p className="text-xs text-[#52647A]">
                  Perbarui foto profil dan informasi kontak Anda
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={closeEditModal}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitProfil(onSubmitProfil)}
              className="flex flex-col gap-4"
            >
              {/* Upload Foto Profil */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#F8FAFD] p-4 rounded-xl border border-[#E4E9F0]">
                <div className="w-20 h-20 rounded-full overflow-hidden border border-[#C9D3DF] bg-[#E2E8F0] shrink-0 flex items-center justify-center">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Preview"
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-10 h-10 text-[#94A3B8]" />
                  )}
                </div>
                <div className="flex-1 flex flex-col gap-2 text-center sm:text-left">
                  <span className="text-xs font-bold text-[#043975]">
                    Foto Profil Akun
                  </span>
                  <p className="text-[11px] text-[#52647A]">
                    Format JPG, PNG, atau WEBP. Ukuran maksimal 2 MB.
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                      id="upload-avatar"
                    />
                    <label
                      htmlFor="upload-avatar"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#043975] hover:bg-[#032B59] text-white text-[11px] font-semibold rounded-md cursor-pointer transition-colors shadow-2xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Pilih Foto</span>
                    </label>
                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-3 py-1.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 text-[11px] font-semibold rounded-md transition-colors cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Data Terkunci (Read-Only) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#F4F6F9] p-3.5 rounded-xl border border-[#C9D3DF]">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-[#52647A] uppercase tracking-wide">
                    Nama Lengkap & Gelar (SK)
                  </span>
                  <input
                    type="text"
                    disabled
                    value={profileData.nama}
                    className="text-xs px-2.5 py-2 bg-white border border-[#C9D3DF] rounded text-[#52647A] cursor-not-allowed font-medium"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-[#52647A] uppercase tracking-wide">
                    NIDN Resmi
                  </span>
                  <input
                    type="text"
                    disabled
                    value={profileData.nidn}
                    className="text-xs px-2.5 py-2 bg-white border border-[#C9D3DF] rounded text-[#52647A] cursor-not-allowed font-medium"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-[#52647A] uppercase tracking-wide">
                    Jabatan Fungsional
                  </span>
                  <input
                    type="text"
                    disabled
                    value={profileData.jabatan}
                    className="text-xs px-2.5 py-2 bg-white border border-[#C9D3DF] rounded text-[#52647A] cursor-not-allowed font-medium"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-[#52647A] uppercase tracking-wide">
                    Program Studi Homebase
                  </span>
                  <input
                    type="text"
                    disabled
                    value={profileData.prodi}
                    className="text-xs px-2.5 py-2 bg-white border border-[#C9D3DF] rounded text-[#52647A] cursor-not-allowed font-medium"
                  />
                </div>
              </div>

              {/* Data yang Bisa Diubah: Email, No HP & Bidang Kepakaran */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="email"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    Email Institusi
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="email@stikombanyuwangi.ac.id"
                    suppressHydrationWarning
                    {...registerProfil("email")}
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white text-[#172B43] outline-none transition-all ${
                      errorsProfil.email
                        ? "border-red-500 focus:border-red-500 ring-1 ring-red-500/20"
                        : "border-[#C9D3DF] focus:border-[#0384D6]"
                    }`}
                  />
                  {errorsProfil.email && (
                    <span className="text-[11px] text-red-500 font-medium">
                      {errorsProfil.email.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="noHp"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    No. WhatsApp / HP
                  </label>
                  <input
                    id="noHp"
                    type="text"
                    placeholder="Contoh: 081234567890"
                    suppressHydrationWarning
                    {...registerProfil("noHp")}
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white text-[#172B43] outline-none transition-all ${
                      errorsProfil.noHp
                        ? "border-red-500 focus:border-red-500 ring-1 ring-red-500/20"
                        : "border-[#C9D3DF] focus:border-[#0384D6]"
                    }`}
                  />
                  {errorsProfil.noHp && (
                    <span className="text-[11px] text-red-500 font-medium">
                      {errorsProfil.noHp.message}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions Modal */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E4E9F0]">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 text-xs font-semibold rounded-md border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#F4F6F9] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer shadow-xs"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-[#043975] text-white px-4 py-3 rounded-xl shadow-lg border border-white/20 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
