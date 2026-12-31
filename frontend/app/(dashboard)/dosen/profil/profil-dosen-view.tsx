"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  ShieldCheck,
  Mail,
  Phone,
  GraduationCap,
  Briefcase,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Edit3,
  X,
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  DEFAULT_DOSEN_PROFIL,
  type DosenProfilData,
} from "@/lib/data/dosen-profil-data";
import {
  dosenProfilSchema,
  gantiPasswordSchema,
  type DosenProfilFormValues,
  type GantiPasswordFormValues,
} from "@/lib/schemas/profil";
import { cn } from "@/lib/utils";

export function ProfilDosenView() {
  const [profileData, setProfileData] =
    React.useState<DosenProfilData>(DEFAULT_DOSEN_PROFIL);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(
    profileData.avatar
  );

  // Data asli dari backend (/api/auth/me)
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/auth/me");
        const b = await r.json();
        const u = b?.data?.user;
        if (batal || b?.status !== "success" || !u) return;
        setProfileData(prev => ({
          ...prev,
          nama: u.nama ?? "",
          nidn: u.nidn ?? "",
          jabatan: "—",
          prodi: u.programStudi?.nama ?? "—",
          email: u.email ?? "",
          noHp: u.noHp ?? "",
          homebase: u.programStudi?.nama ?? "",
          avatar: u.foto ?? null,
          statusDosen: u.status ?? "—",
          roles: Array.isArray(u.roles) ? u.roles : [],
        }));
        setAvatarPreview(u.foto ?? null);
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);

const LABEL_ROLE_DOSEN: Record<string, string> = {
  DOSEN: "Dosen Pengusul",
  KAPRODI: "Ketua Program Studi",
  PRODI: "Staf Program Studi",
  REVIEWER: "Reviewer Independen",
  ADMIN: "Administrator LPPM",
  KETUA_LPPM: "Ketua LPPM",
  KETUA_STIKOM: "Ketua STIKOM",
};

const LAPORAN_ERROR_NETRAL = "Tidak dapat terhubung ke server LPPM.";
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isEditModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsEditModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditModalOpen]);

  // State Password Form Toggle
  const [showOldPass, setShowOldPass] = React.useState(false);
  const [showNewPass, setShowNewPass] = React.useState(false);
  const [showConfirmPass, setShowConfirmPass] = React.useState(false);

  // Toast feedback state
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [toastType, setToastType] = React.useState<"success" | "error">("success");
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToastType(type);
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Form: Edit Profil
  const {
    register: registerProfil,
    handleSubmit: handleSubmitProfil,
    setValue: setValueProfil,
    reset: resetProfil,
    formState: { errors: errorsProfil },
  } = useForm<DosenProfilFormValues>({
    resolver: zodResolver(dosenProfilSchema),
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
      showToast("Ukuran file foto maksimal 2 MB.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setAvatarPreview(result);
      setValueProfil("avatar", result, { shouldDirty: true });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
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

  const onSubmitProfil = async (data: DosenProfilFormValues) => {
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
        showToast(body?.detail ?? `Gagal memperbarui profil (status ${res.status}).`, "error");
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
      showToast("Profil dosen berhasil disimpan ke database.", "success");
    } catch {
      showToast("Gagal terhubung ke server saat menyimpan profil.", "error");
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
        showToast(body?.detail || "Kata sandi saat ini tidak sesuai.", "error");
        return;
      }
      resetPass();
      showToast("Kata sandi akun SSO LPPM berhasil diperbarui.", "success");
    } catch {
      showToast("Gagal terhubung ke server untuk memperbarui kata sandi.", "error");
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-20 font-montserrat max-w-[1200px] mx-auto w-full">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#52647A] mb-1">
            <Link
              href="/dosen"
              className="hover:text-[#043975] transition-colors"
            >
              Ruang Dosen
            </Link>
            <span>/</span>
            <span className="text-[#043975]">Profil Saya</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
            Profil Saya
          </h1>
          <p className="text-[13px] text-[#52647A] mt-0.5">
            Informasi identitas dosen homebase{" "}
            <strong className="text-[#172B43]">{profileData.homebase}</strong>{" "}
            dan pengaturan keamanan akun.
          </p>
        </div>

        <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
          <button
            type="button"
            onClick={openEditModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-[#EAF3FA] border border-[#043975] text-[#043975] text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-2xs"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profil Dosen</span>
          </button>
        </div>
      </div>

      {/* Hero Card Profil Dosen (Persis Gambar Mockup) */}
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
            {profileData.jabatan && profileData.jabatan !== "—" && (
              <>
                <strong className="text-[#043975] font-bold">
                  {profileData.jabatan}
                </strong>{" "}
                ·{" "}
              </>
            )}
            <span className="text-[#52647A]">NIDN {profileData.nidn || "—"}</span>
          </div>

          {/* Status & Peran SSO */}
          <div className="text-[12px] text-[#52647A]">
            Status:{" "}
            <span className="text-[#176443] font-semibold">
              {profileData.statusDosen === "AKTIF"
                ? "Aktif"
                : profileData.statusDosen === "NONAKTIF"
                  ? "Nonaktif"
                  : profileData.statusDosen || "—"}
            </span>{" "}
            · Peran:{" "}
            <span className="text-[#043975] font-semibold">
              {(profileData.roles || []).map((r) => LABEL_ROLE_DOSEN[r] ?? r).join(", ") || "—"}
            </span>
          </div>

          <div className="pt-3 border-t border-[#E4E9F0] grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
                Email Institusi
              </span>
              <span className="text-[13px] font-medium text-[#172B43] break-all">
                {profileData.email || "—"}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
                No. WhatsApp / Telepon
              </span>
              <span className="text-[13px] font-medium text-[#172B43]">
                {profileData.noHp || "—"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Form Ganti Password & Informasi Akun */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom 1-2: Form Ganti Password */}
        <div className="lg:col-span-2 bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-[#EAF3FA] flex items-center justify-center text-[#0384D6]">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#043975]">
                  Keamanan Akun SSO & Ganti Kata Sandi
                </h3>
                <p className="text-[12px] text-[#52647A]">
                  Perbarui kata sandi akun LPPM Anda secara berkala untuk menjaga
                  keamanan data usulan hibah dan publikasi.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmitPass(onSubmitPass)}
              className="flex flex-col gap-4 mt-5"
            >
              {/* Password Lama */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="passwordLama"
                  className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                >
                  Kata Sandi Saat Ini <span className="text-[#B42318]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="passwordLama"
                    type={showOldPass ? "text" : "password"}
                    autoComplete="current-password"
                    suppressHydrationWarning
                    {...registerPass("passwordLama")}
                    placeholder="Masukkan kata sandi lama Anda"
                    className="w-full text-xs sm:text-[13px] px-3.5 py-2.5 pr-10 bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] focus:border-[#0384D6] outline-none transition-colors"
                  />
                  <button type="button" aria-label={showOldPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowOldPass(!showOldPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52647A] hover:text-[#043975] cursor-pointer"
                  >
                    {showOldPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errorsPass.passwordLama && (
                  <span className="text-[11px] text-[#B42318] font-medium">
                    {errorsPass.passwordLama.message}
                  </span>
                )}
              </div>

              {/* Grid 2 Kolom Password Baru */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Password Baru */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="passwordBaru"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    Kata Sandi Baru <span className="text-[#B42318]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="passwordBaru"
                      type={showNewPass ? "text" : "password"}
                      autoComplete="new-password"
                      suppressHydrationWarning
                      {...registerPass("passwordBaru")}
                      placeholder="Min. 8 karakter (huruf besar & angka)"
                      className="w-full text-xs sm:text-[13px] px-3.5 py-2.5 pr-10 bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] focus:border-[#0384D6] outline-none transition-colors"
                    />
                    <button type="button" aria-label={showNewPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52647A] hover:text-[#043975] cursor-pointer"
                    >
                      {showNewPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errorsPass.passwordBaru && (
                    <span className="text-[11px] text-[#B42318] font-medium">
                      {errorsPass.passwordBaru.message}
                    </span>
                  )}
                </div>

                {/* Konfirmasi Password Baru */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="konfirmasiPassword"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    Ulangi Kata Sandi Baru{" "}
                    <span className="text-[#B42318]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="konfirmasiPassword"
                      type={showConfirmPass ? "text" : "password"}
                      autoComplete="new-password"
                      suppressHydrationWarning
                      {...registerPass("konfirmasiPassword")}
                      placeholder="Ulangi kata sandi baru"
                      className="w-full text-xs sm:text-[13px] px-3.5 py-2.5 pr-10 bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] focus:border-[#0384D6] outline-none transition-colors"
                    />
                    <button
                      type="button"
                      aria-label={showConfirmPass ? "Sembunyikan konfirmasi kata sandi" : "Tampilkan konfirmasi kata sandi"}
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52647A] hover:text-[#043975] cursor-pointer"
                    >
                      {showConfirmPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errorsPass.konfirmasiPassword && (
                    <span className="text-[11px] text-[#B42318] font-medium">
                      {errorsPass.konfirmasiPassword.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingPass}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Perbarui Kata Sandi</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Kolom 3: Catatan Otoritas & Keamanan Akun */}
        <div className="bg-[#FAFBFD] border border-[#C9D3DF] rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[#043975] font-bold text-[13px]">
              <ShieldCheck className="w-4 h-4 text-[#0384D6]" />
              <span>Otoritas Data Kepegawaian</span>
            </div>
            <p className="text-[12px] text-[#52647A] leading-relaxed">
              Nama resmi, NIDN, program studi homebase, dan jabatan fungsional/struktural
              ditentukan langsung berdasarkan Surat Keputusan (SK) resmi melalui
              Admin LPPM.
            </p>
            <div className="bg-white border border-[#E4E9F0] rounded-xl p-3.5 text-[11px] text-[#172B43] flex flex-col gap-1.5">
              <span className="font-bold text-[#043975]">
                Ada pembaruan Jafung atau SK Jabatan?
              </span>
              <span className="text-[#52647A]">
                Silakan ajukan berkas salinan SK ke bagian Tata Usaha LPPM STIKOM
                PGRI Banyuwangi untuk pemutakhiran data master akun Anda.
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E9F0] text-[11px] text-[#52647A]">
            Data master bersumber dari sistem kepegawaian STIKOM.
          </div>
        </div>
      </div>

      {/* Modal: Edit Profil Dosen */}
      {isEditModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#043975]/45 backdrop-blur-[2px] p-4"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-2xl max-w-lg w-full p-6 shadow-xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <h3 className="text-[15px] font-bold text-[#043975]">
                Perbarui Data Profil Dosen
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setIsEditModalOpen(false)}
                className="text-[#52647A] hover:text-[#043975] p-1 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitProfil(onSubmitProfil)}
              className="flex flex-col gap-4 text-xs"
            >
              {/* Foto Profil Uploader Section */}
              <div className="flex flex-col gap-2">
                <label className="font-bold text-[#172B43] uppercase tracking-wide">
                  Foto Profil Dosen
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border border-[#C9D3DF] bg-[#E2E8F0] shrink-0 flex items-center justify-center">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Preview"
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-[#94A3B8]" />
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#043975] hover:bg-[#032B59] text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Pilih Foto Baru</span>
                      </button>
                      {avatarPreview && (
                        <button
                          type="button"
                          onClick={handleRemoveAvatar}
                          className="px-2.5 py-1.5 border border-[#C9D3DF] text-[#B42318] hover:bg-[#FDEDEA] text-[11px] font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-[#52647A]">
                      Format PNG/JPG/WebP, rasio 1:1, maks. 2 MB.
                    </span>
                  </div>
                </div>
              </div>

              {/* Data Terkunci (Read-only) */}
              <div className="p-3 bg-[#F8FAFD] border border-[#E4E9F0] rounded-xl flex flex-col gap-2.5">
                <div className="flex items-center gap-1.5 text-[#043975] font-bold text-[11px]">
                  <Lock className="w-3.5 h-3.5 text-[#0384D6]" />
                  <span>Data Master Kepegawaian (Terkunci Sesuai SK)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#52647A] block">Nama Lengkap</span>
                    <strong className="text-[#172B43]">{profileData.nama}</strong>
                  </div>
                  <div>
                    <span className="text-[#52647A] block">NIDN Resmi</span>
                    <strong className="text-[#172B43]">{profileData.nidn}</strong>
                  </div>
                  <div>
                    <span className="text-[#52647A] block">Program Studi</span>
                    <strong className="text-[#172B43]">{profileData.prodi}</strong>
                  </div>
                  <div>
                    <span className="text-[#52647A] block">Jabatan Struktural / Jafung</span>
                    <strong className="text-[#043975]">{profileData.jabatan}</strong>
                  </div>
                </div>
              </div>

              {/* Data yang Bisa Diedit */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="modal_email"
                  className="font-bold text-[#172B43] uppercase tracking-wide"
                >
                  Email Institusi <span className="text-[#B42318]">*</span>
                </label>
                <input
                  id="modal_email"
                  type="email"
                  {...registerProfil("email")}
                  className="w-full text-xs px-3 py-2 bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] focus:border-[#0384D6] outline-none"
                />
                {errorsProfil.email && (
                  <span className="text-[10px] text-[#B42318]">
                    {errorsProfil.email.message}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="modal_nohp"
                  className="font-bold text-[#172B43] uppercase tracking-wide"
                >
                  No. WhatsApp / HP <span className="text-[#B42318]">*</span>
                </label>
                <input
                  id="modal_nohp"
                  type="text"
                  {...registerProfil("noHp")}
                  className="w-full text-xs px-3 py-2 bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] focus:border-[#0384D6] outline-none"
                />
                {errorsProfil.noHp && (
                  <span className="text-[10px] text-[#B42318]">
                    {errorsProfil.noHp.message}
                  </span>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E4E9F0]">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border border-[#C9D3DF] text-[#52647A] hover:bg-[#F4F6F9] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className={cn(
            "text-white px-5 py-3.5 rounded-xl shadow-xl flex items-center gap-3 border border-white/20 text-xs font-semibold",
            toastType === "error" ? "bg-[#B42318]" : "bg-[#043975]"
          )}>
            {toastType === "error" ? (
              <AlertCircle className="w-4 h-4 text-red-200 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#9AD4BA] shrink-0" />
            )}
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
