"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  FileText,
  CheckSquare,
  GraduationCap,
  ShieldCheck,
  Award,
  ChevronRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { loginSchema, type LoginFormData } from "@/lib/schemas/auth";
import {
  setStoredUser,
  setActiveRole,
  setAuthToken,
  type UserAccount,
  type RoleKey,
} from "@/lib/auth";
import { authService } from "@/lib/api/services/auth.service";

interface RoleDefinition {
  title: string;
  desc: string;
  url: string;
  icon: React.ReactNode;
}

const ROLE_DEFINITIONS: Record<string, RoleDefinition> = {
  DOSEN: {
    title: "Dosen Pengusul",
    desc: "Pengajuan proposal riset, pengabdian masyarakat, dan pelaporan kegiatan.",
    url: "/dosen",
    icon: <FileText className="w-5 h-5" />,
  },
  REVIEWER: {
    title: "Reviewer Proposal",
    desc: "Penilaian substantif dan blind review proposal usulan hibah.",
    url: "/reviewer",
    icon: <CheckSquare className="w-5 h-5" />,
  },
  KAPRODI: {
    title: "Ketua Program Studi",
    desc: "Verifikasi keilmuan usulan dosen prodi dan rekap capaian kinerja.",
    url: "/kaprodi",
    icon: <GraduationCap className="w-5 h-5" />,
  },
  ADMIN: {
    title: "Administrator LPPM",
    desc: "Verifikasi berkas, penugasan reviewer, SK/ST, dan tata kelola portal.",
    url: "/admin",
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  KETUA_LPPM: {
    title: "Ketua Lembaga / Pimpinan",
    desc: "Monitoring eksekutif capaian tridharma, rekapitulasi, dan persetujuan.",
    url: "/ketua",
    icon: <Award className="w-5 h-5" />,
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [authError, setAuthError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [authenticatedUser, setAuthenticatedUser] =
    React.useState<UserAccount | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      nidn: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setAuthError(null);
    setIsLoading(true);

    try {
      // Login HANYA lewat backend API (cookie httpOnly). Tanpa mock/fallback:
      // akun & role datang dari database, bukan karangan klien.
      const akun = await authService.login(data);
      if (akun) {
        handleAuthSuccess(akun);
        return;
      }
      setAuthError("Kombinasi NIDN dan kata sandi tidak ditemukan.");
    } catch (backendError) {
      const message =
        backendError instanceof Error
          ? backendError.message
          : "Gagal terhubung ke server backend LPPM.";
      setAuthError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = (user: UserAccount, token?: string) => {
    // Simpan data akun & token ke storage sesi
    setStoredUser(user);
    if (token) {
      setAuthToken(token);
    }

    if (user.roles.length === 1) {
      // Akun single role langsung diarahkan ke ruang kerja
      const roleKey = user.roles[0];
      setActiveRole(roleKey);
      const target = ROLE_DEFINITIONS[roleKey]?.url || "/dosen";
      toast.success(`Selamat datang, ${user.nama}`, {
        description: `Mengarahkan ke ${ROLE_DEFINITIONS[roleKey]?.title || "Dashboard"}...`,
      });
      router.push(target);
    } else {
      // Akun multi-role: buka langkah 2 untuk memilih peran
      setAuthenticatedUser(user);
      toast.info("Akun SSO Terverifikasi", {
        description: "Silakan pilih ruang kerja untuk sesi Anda.",
      });
    }
  };

  const handleSelectRole = (roleKey: string) => {
    setActiveRole(roleKey as RoleKey);

    const def = ROLE_DEFINITIONS[roleKey];
    toast.success(`Ruang kerja terpilih: ${def?.title || roleKey}`, {
      description: `Mengarahkan ke dashboard...`,
    });
    router.push(def?.url || "/dosen");
  };

  const handleQuickFill = (nidn: string, pass: string) => {
    setValue("nidn", nidn, { shouldValidate: true });
    setValue("password", pass, { shouldValidate: true });
    setAuthError(null);
  };

  return (
    <div className="w-full max-w-[460px] bg-white border border-[#C9D3DF] rounded-2xl shadow-sm p-6 sm:p-8">
      {/* Alert Error Banner */}
      {authError && (
        <div
          className="bg-[#FEE4E2] border border-[#FDA29B] text-[#B42318] p-3.5 rounded-lg flex items-start gap-2.5 text-xs sm:text-sm mb-5 animate-in fade-in duration-150"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      {/* ========================================================
          LANGKAH 1: KREDENSIAL SSO (NIDN + KATA SANDI)
         ======================================================== */}
      {!authenticatedUser ? (
        <section id="step-credentials">
          <header className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-[#043975] tracking-tight mb-1.5">
              Login LPPM
            </h1>
            <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
              Gunakan Nomor Induk Dosen Nasional (NIDN) dan kata sandi akun SSO
              institusi Anda.
            </p>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* Input NIDN */}
            <div>
              <label
                htmlFor="input-nidn"
                className="block text-xs sm:text-sm font-semibold text-[#172B43] mb-1.5"
              >
                Nomor Induk Dosen Nasional (NIDN)
              </label>
              <div className="relative flex items-center">
                <User
                  className="absolute left-3 text-[#52647A] pointer-events-none"
                  size={18}
                />
                <input
                  id="input-nidn"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  placeholder="Masukkan NIDN"
                  {...register("nidn")}
                  className={`w-full h-11 pl-10 pr-3 text-sm border rounded-lg bg-white text-[#172B43] outline-none transition-all placeholder:text-[#8E9BAE] ${
                    errors.nidn
                      ? "border-[#B42318] focus:border-[#B42318] focus:ring-1 focus:ring-[#B42318]"
                      : "border-[#C9D3DF] focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6]"
                  }`}
                />
              </div>
              {errors.nidn ? (
                <span className="text-xs text-[#B42318] mt-1 block">
                  {errors.nidn.message}
                </span>
              ) : (
                <span className="text-[11px] text-[#52647A] mt-1 block">
                  10 digit NIDN atau nomor induk pegawai terdaftar
                </span>
              )}
            </div>

            {/* Input Kata Sandi */}
            <div>
              <label
                htmlFor="input-password"
                className="block text-xs sm:text-sm font-semibold text-[#172B43] mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative flex items-center">
                <Lock
                  className="absolute left-3 text-[#52647A] pointer-events-none"
                  size={18}
                />
                <input
                  id="input-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  {...register("password")}
                  className={`w-full h-11 pl-10 pr-10 text-sm border rounded-lg bg-white text-[#172B43] outline-none transition-all placeholder:text-[#8E9BAE] ${
                    errors.password
                      ? "border-[#B42318] focus:border-[#B42318] focus:ring-1 focus:ring-[#B42318]"
                      : "border-[#C9D3DF] focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 p-1 text-[#52647A] hover:text-[#043975] transition-colors cursor-pointer"
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <span className="text-xs text-[#B42318] mt-1 block">
                  {errors.password.message}
                </span>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 bg-[#043975] hover:bg-[#032B59] text-white font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:bg-[#8E9BAE] disabled:cursor-not-allowed pt-0.5"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk ke Sistem</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Demo Quick-Fill Section */}
          <div className="mt-7 pt-5 border-t border-[#E4E9F0]">
            <div className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider mb-3">
              Akun Uji Coba SSO (Klik untuk Isi Cepat)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill("0412345684", "LppmDemo123!")}
                className="bg-[#F8FAFC] border border-[#C9D3DF] hover:border-[#0384D6] hover:bg-[#EAF3FA] rounded-lg p-2.5 text-left transition-colors cursor-pointer"
              >
                <span className="block text-xs font-bold text-[#043975]">
                  Prof. Multi Role
                </span>
                <span className="block text-[11px] text-[#52647A]">
                  Dosen · Kaprodi
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill("9999999001", "LppmDemo123!")}
                className="bg-[#F8FAFC] border border-[#C9D3DF] hover:border-[#0384D6] hover:bg-[#EAF3FA] rounded-lg p-2.5 text-left transition-colors cursor-pointer"
              >
                <span className="block text-xs font-bold text-[#043975]">
                  Admin LPPM
                </span>
                <span className="block text-[11px] text-[#52647A]">
                  Tata Kelola &amp; Verifikator
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill("0412345678", "LppmDemo123!")}
                className="bg-[#F8FAFC] border border-[#C9D3DF] hover:border-[#0384D6] hover:bg-[#EAF3FA] rounded-lg p-2.5 text-left transition-colors cursor-pointer"
              >
                <span className="block text-xs font-bold text-[#043975]">
                  Kaprodi TI
                </span>
                <span className="block text-[11px] text-[#52647A]">
                  Verifikasi Keilmuan Prodi
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill("9999999003", "LppmDemo123!")}
                className="bg-[#F8FAFC] border border-[#C9D3DF] hover:border-[#0384D6] hover:bg-[#EAF3FA] rounded-lg p-2.5 text-left transition-colors cursor-pointer"
              >
                <span className="block text-xs font-bold text-[#043975]">
                  Ketua LPPM
                </span>
                <span className="block text-[11px] text-[#52647A]">
                  Pimpinan Lembaga
                </span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* ========================================================
           LANGKAH 2: PILIH PERAN AKTIF (JIKA MULTI-ROLE)
           ======================================================== */
        <section id="step-role-select" className="space-y-5 animate-in fade-in duration-150">
          <header className="mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[#043975] tracking-tight mb-1.5">
              Pilih Ruang Kerja
            </h2>
            <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed">
              Akun SSO Anda memiliki beberapa hak akses peran. Pilih peran untuk
              sesi kerja ini:
            </p>
          </header>

          {/* Ringkasan Profil Pengguna */}
          <div className="bg-[#F8FAFC] border border-[#E4E9F0] rounded-xl p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EAF3FA] border border-[#C9D3DF] text-[#043975] flex items-center justify-center shrink-0 font-bold">
              <User size={20} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-[#043975] truncate">
                {authenticatedUser.nama}
              </span>
              <span className="text-xs text-[#52647A]">
                NIDN: {authenticatedUser.nidn} · {authenticatedUser.prodi}
              </span>
            </div>
          </div>

          {/* Daftar Opsi Peran */}
          <div className="space-y-2.5">
            {authenticatedUser.roles.map((roleKey) => {
              const def = ROLE_DEFINITIONS[roleKey];
              if (!def) return null;
              return (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => handleSelectRole(roleKey)}
                  className="w-full bg-white border border-[#C9D3DF] hover:border-[#0384D6] hover:bg-[#EAF3FA] rounded-xl p-3.5 text-left transition-all cursor-pointer flex items-start gap-3.5 group shadow-xs"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#EAF3FA] border border-[#C9D3DF] text-[#043975] group-hover:bg-[#043975] group-hover:text-white transition-colors flex items-center justify-center shrink-0 mt-0.5">
                    {def.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#043975]">
                        {def.title}
                      </span>
                      <ChevronRight size={16} className="text-[#8E9BAE] group-hover:text-[#043975] transition-colors" />
                    </div>
                    <p className="text-xs text-[#52647A] leading-relaxed mt-0.5">
                      {def.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tombol Kembali / Ganti Akun */}
          <button
            type="button"
            onClick={() => setAuthenticatedUser(null)}
            className="w-full h-10 bg-transparent border border-[#C9D3DF] hover:bg-[#F8FAFC] text-[#52647A] hover:text-[#043975] font-semibold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Batal &amp; Gunakan Akun Lain</span>
          </button>
        </section>
      )}
    </div>
  );
}

