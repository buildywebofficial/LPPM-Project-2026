"use client";

import * as React from "react";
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
  DEFAULT_KETUA_PROFIL,
  KETUA_INSTITUTION_METRICS,
  KETUA_DUTIES,
  KETUA_DECISION_HISTORY,
  type KetuaProfilData,
} from "@/lib/data/ketua-profil-data";
import {
  ketuaProfilSchema,
  gantiPasswordSchema,
  type KetuaProfilFormValues,
  type GantiPasswordFormValues,
} from "@/lib/schemas/profil";

export function ProfilKetuaView() {
  const [metrics, setMetrics] = React.useState(KETUA_INSTITUTION_METRICS);
  const [keputusan, setKeputusan] = React.useState<typeof KETUA_DECISION_HISTORY>([]);
  const [activePeriode, setActivePeriode] = React.useState<string>("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadTick, setReloadTick] = React.useState(0);

  // Riwayat keputusan = surat tugas/keputusan asli dari database.
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/surat-tugas", { credentials: "include" });
        const b = await r.json().catch(() => null);
        if (batal) return;
        if (!r.ok || b?.status !== "success") {
          setErrorMsg((prev) => prev || (b?.detail ?? "Gagal memuat riwayat surat tugas."));
          return;
        }
        setKeputusan((b.data?.suratTugas ?? []).slice(0, 8).map((s: any) => ({
          nomor: s.nomorSt || s.nomorSk || "—",
          perihal: s.judul,
          tanggal: new Date(s.tanggalTerbit || s.updatedAt)
            .toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
          status:
            s.status === "LOLOS"
              ? "Lolos Didanai"
              : s.status === "SELESAI"
                ? "Selesai"
                : s.status === "MENUNGGU_SK_ST"
                  ? "Siap SK/ST"
                  : s.status || "—",
        })));
      } catch {
        if (!batal) setErrorMsg((prev) => prev || "Tidak dapat terhubung ke server saat memuat surat tugas.");
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  // Metrik institusi & periode aktif dihitung dari API, bukan angka mati.
  React.useEffect(() => {
    let batal = false;
    setErrorMsg(null);
    (async () => {
      try {
        const [rPr, rSt, rPer] = await Promise.all([
          fetch("/api/proposal?per=100", { credentials: "include" }),
          fetch("/api/surat-tugas", { credentials: "include" }),
          fetch("/api/rekap/periode", { credentials: "include" }).catch(() => null),
        ]);
        const bPr = await rPr.json().catch(() => null);
        const bSt = await rSt.json().catch(() => null);
        if (batal) return;
        if (!rPr.ok || bPr?.status !== "success") {
          setErrorMsg(bPr?.detail ?? "Gagal memuat metrik institusi.");
          return;
        }
        const props = ((bPr.data?.proposals ?? []) as Array<Record<string, any>>)
          .filter((p) => p.status !== "DRAFT");
        const lolos = props.filter((p) => ["LOLOS", "SELESAI", "MENUNGGU_SK_ST"].includes(p.status)).length;
        const pagu = props.reduce((a, p) => a + (Number(p.anggaran) || 0), 0);
        const st = ((bSt?.data?.suratTugas ?? []) as Array<Record<string, any>>)
          .filter((s) => s.nomorSt || s.nomorSk).length;
        setMetrics([
          { title: "Total Usulan Masuk", value: `${props.length} Usulan`,
            desc: "Seluruh periode berjalan (non-draf)", highlightColor: "#026AA7" },
          { title: "Surat Tugas (ST) Diterbitkan", value: `${st} ST`,
            desc: "Riset, Abdimas & HKI" },
          { title: "Proposal Lolos", value: `${lolos} Lolos`,
            desc: "Selesai seleksi & dilaksanakan" },
          { title: "Total Pagu Diusulkan",
            value: `Rp${(pagu / 1_000_000).toLocaleString("id-ID")} jt`,
            desc: "Akumulasi usulan non-draf" },
        ]);
        if (rPer && rPer.ok) {
          const bPer = await rPer.json().catch(() => null);
          const aktif = Array.isArray(bPer?.data?.periode)
            ? bPer.data.periode.find((p: { isActive?: boolean; nama?: string }) => p.isActive)
            : null;
          if (!batal && aktif?.nama) setActivePeriode(String(aktif.nama));
        }
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server saat memuat metrik.");
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  const [profileData, setProfileData] = React.useState<KetuaProfilData>(
    DEFAULT_KETUA_PROFIL
  );

  // Data asli dari backend (/api/auth/me)
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/auth/me", { credentials: "include" });
        const b = await r.json().catch(() => null);
        const u = b?.data?.user;
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !u) {
          setErrorMsg((prev) => prev || (b?.detail ?? "Gagal memuat data profil."));
          return;
        }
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
      } catch {
        if (!batal) setErrorMsg((prev) => prev || "Tidak dapat terhubung ke server saat memuat profil.");
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(
    profileData.avatar
  );

  // State Modal
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  const roleLabel = React.useMemo(() => {
    if (profileData.roles.includes("KETUA_STIKOM") && !profileData.roles.includes("KETUA_LPPM")) {
      return "Ketua STIKOM";
    }
    if (profileData.roles.includes("KETUA_LPPM")) {
      return "Ketua LPPM";
    }
    return "Pimpinan";
  }, [profileData.roles]);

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
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Form: Edit Profil
  const {
    register: registerProfil,
    handleSubmit: handleSubmitProfil,
    setValue: setValueProfil,
    reset: resetProfil,
    formState: { errors: errorsProfil },
  } = useForm<KetuaProfilFormValues>({
    resolver: zodResolver(ketuaProfilSchema),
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

  const onSubmitProfil = async (data: KetuaProfilFormValues) => {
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
      showToast("Profil Pimpinan LPPM berhasil disimpan ke database.");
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
    <div className="flex flex-col gap-6 pb-20 font-montserrat max-w-[1240px] mx-auto w-full">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
            Profil Saya
          </h1>
          <p className="text-[13px] text-[#52647A] mt-0.5">
            Informasi identitas {roleLabel} STIKOM PGRI Banyuwangi dan pengaturan keamanan akun SSO.
          </p>
        </div>

        <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
          {activePeriode && (
            <span className="text-[12px] font-semibold text-[#52647A] bg-white border border-[#C9D3DF] px-3 py-1.5 rounded-lg shadow-2xs">
              {activePeriode}
            </span>
          )}
          <button
            type="button"
            onClick={openEditModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-[#EAF3FA] border border-[#043975] text-[#043975] text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-2xs"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profil Pimpinan</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-[#FDEDEA] border border-[#F7B5A9] rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#B42318]">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setReloadTick((t) => t + 1)}
            className="px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-md hover:bg-[#EAF3FA] cursor-pointer shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Hero Card Profil Ketua (All-in-One SSO Card) */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col md:flex-row items-center md:items-start gap-6">
        {/* Avatar Bulat Besar */}
        <div className="relative shrink-0">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-[#C9D3DF] shadow-xs flex items-center justify-center bg-[#E2E8F0]">
            {profileData.avatar ? (
              <img
                src={profileData.avatar}
                alt={profileData.nama}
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
                <rect width="96" height="96" fill="#CBD5E1" />
                <circle cx="48" cy="37" r="18" fill="#475569" />
                <path
                  d="M48 60 C30 60 14 74 6 96 L90 96 C82 74 66 60 48 60 Z"
                  fill="#475569"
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
              {profileData.jabatan} · NIDN {profileData.nidn}
            </div>
            <div className="text-[12px] text-[#64748B] mt-0.5">
              {profileData.homebase}
            </div>
          </div>

          {/* Status & Peran SSO (Clean Plain Typography - Tanpa Pill Badges) */}
          <div className="text-[12px] text-[#52647A]">
            Status:{" "}
            <span className="text-[#176443] font-semibold">
              {profileData.statusDosen === "AKTIF" ? "Aktif" : profileData.statusDosen === "NONAKTIF" ? "Nonaktif" : profileData.statusDosen || "—"}
            </span>{" "}
            · Peran:{" "}
            <span className="text-[#043975] font-semibold">
              {profileData.roles
                .map((r) =>
                  r === "KETUA_LPPM"
                    ? "Ketua LPPM"
                    : r === "KETUA_STIKOM"
                      ? "Ketua STIKOM"
                      : r === "ADMIN"
                        ? "Administrator LPPM"
                        : r === "KAPRODI"
                          ? "Ketua Program Studi"
                          : r === "PRODI"
                            ? "Staf Program Studi"
                            : r === "REVIEWER"
                              ? "Reviewer"
                              : r === "DOSEN"
                                ? "Dosen Pengusul"
                                : r
                )
                .join(", ") || "—"}
            </span>
          </div>

          <div className="pt-3 border-t border-[#E4E9F0] grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
                Email Institusi Resmi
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

      {/* 4 Grid Metrik Kelembagaan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between"
          >
            <div className="text-[12px] font-bold text-[#52647A]">
              {metric.title}
            </div>
            <div
              className="text-xl sm:text-2xl font-extrabold my-1.5"
              style={{
                color: metric.highlightColor || "var(--color-text-main, #172B43)",
              }}
            >
              {metric.value}
            </div>
            <div className="text-[11px] text-[#64748B]">{metric.desc}</div>
          </div>
        ))}
      </div>

      {/* Wewenang & Riwayat ST Pimpinan (stacked agar tabel tidak terpotong) */}
      <div className="flex flex-col gap-6">
        {/* Panel 1: Wewenang Eksekutif Pimpinan */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 sm:px-6 border-b border-[#E4E9F0] flex items-center justify-between bg-[#F8FAFC]">
            <h2 className="text-[15px] font-bold text-[#043975]">
              Wewenang & Tanggung Jawab Eksekutif
            </h2>
            <span className="text-[11px] font-bold text-[#52647A]">
              Statuta LPPM
            </span>
          </div>
          <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {KETUA_DUTIES.map((duty) => (
              <div key={duty.id} className="flex items-start gap-3.5">
                <span className="w-6 h-6 rounded-full bg-[#EAF3FA] text-[#043975] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {duty.id}
                </span>
                <div className="flex flex-col gap-0.5">
                  <strong className="text-xs text-[#172B43] leading-snug">
                    {duty.title}
                  </strong>
                  <p className="text-[11.5px] text-[#52647A] leading-relaxed">
                    {duty.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Riwayat Penetapan ST & Berita Acara Terkini */}
        <div className="min-w-0 bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 sm:px-6 border-b border-[#E4E9F0] flex items-center justify-between bg-[#F8FAFC]">
            <h2 className="text-[15px] font-bold text-[#043975]">
              Riwayat Surat Tugas & Keputusan Terkini
            </h2>
            {activePeriode && (
              <span className="text-[11px] font-bold text-[#52647A]">
                {activePeriode}
              </span>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E4E9F0] bg-[#F8FAFC] text-[#52647A] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Nomor Dokumen</th>
                  <th className="py-3 px-4">Perihal Keputusan</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0] text-[#172B43]">
                {keputusan.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#52647A]">
                      Belum ada surat tugas atau keputusan yang tercatat.
                    </td>
                  </tr>
                ) : (
                  keputusan.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#F8FAFD] transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#043975] whitespace-nowrap">
                        {item.nomor}
                      </td>
                      <td className="py-3 px-4 text-[#172B43]">{item.perihal}</td>
                      <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                        {item.tanggal}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span className="font-bold text-[#176443] text-xs">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Grid: Form Ganti Password & Informasi Akun */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom 1-2: Form Ganti Password SSO */}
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
                  htmlFor="passwordLamaKetua"
                  className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                >
                  Kata Sandi Saat Ini <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="passwordLamaKetua"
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
                    htmlFor="passwordBaruKetua"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    Kata Sandi Baru <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="passwordBaruKetua"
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
                    htmlFor="konfirmasiPasswordKetua"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    Konfirmasi Sandi Baru <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="konfirmasiPasswordKetua"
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

        {/* Kolom 3: Kartu Otoritas Kepegawaian */}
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
                  Sinkronisasi Master SK Pimpinan
                </p>
              </div>
            </div>

            <p className="text-[12px] text-[#52647A] leading-relaxed">
              Berdasarkan kebijakan data SSO LPPM STIKOM PGRI Banyuwangi, informasi resmi seperti{" "}
              <strong>Nama Lengkap, NIDN, Jabatan Fungsional, dan Periode Jabatan</strong> bersumber langsung dari SK Rektor / Pengurus Perkumpulan PGRI Banyuwangi.
            </p>

            <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-3 text-[11px] text-[#043975] leading-relaxed flex flex-col gap-1">
              <span className="font-bold">Ketentuan Pemutakhiran:</span>
              <span>
                Pembaruan data jabatan resmi pimpinan institusi diproses secara administratif melalui Bagian Kepegawaian & Tata Usaha LPPM STIKOM Banyuwangi.
              </span>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#E4E9F0] flex items-center justify-between text-[11px] text-[#52647A]">
            <span>Hak Akses Terverifikasi</span>
            <span className="font-bold text-[#166534]">{roleLabel} SSO</span>
          </div>
        </div>
      </div>

      {/* Modal Edit Profil Pimpinan */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-edit-profil-ketua-title"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-xl w-full p-6 sm:p-7 shadow-xl space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <div>
                <h3 id="modal-edit-profil-ketua-title" className="text-base font-bold text-[#043975]">
                  Edit Profil Pimpinan
                </h3>
                <p className="text-xs text-[#52647A]">
                  Perbarui foto profil dan kontak dinas {roleLabel}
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
                      id="upload-avatar-ketua"
                    />
                    <label
                      htmlFor="upload-avatar-ketua"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-md hover:bg-[#EAF3FA] cursor-pointer transition-colors shadow-2xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Unggah Foto</span>
                    </label>
                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-white border border-red-200 rounded-md hover:bg-red-50 cursor-pointer transition-colors"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Data Terkunci (Read-Only) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide flex items-center gap-1">
                    <span>Nama Lengkap & Gelar</span>
                    <span className="text-[10px] text-[#64748B] font-normal">(SK Resmi)</span>
                  </label>
                  <input
                    type="text"
                    disabled
                    value={profileData.nama}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] bg-[#F1F5F9] text-[#52647A] cursor-not-allowed"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide flex items-center gap-1">
                    <span>NIDN</span>
                    <span className="text-[10px] text-[#64748B] font-normal">(SK Resmi)</span>
                  </label>
                  <input
                    type="text"
                    disabled
                    value={profileData.nidn}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] bg-[#F1F5F9] text-[#52647A] cursor-not-allowed font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide flex items-center gap-1">
                    <span>Jabatan Fungsional</span>
                    <span className="text-[10px] text-[#64748B] font-normal">(SK Resmi)</span>
                  </label>
                  <input
                    type="text"
                    disabled
                    value={profileData.jabatan}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] bg-[#F1F5F9] text-[#52647A] cursor-not-allowed"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide flex items-center gap-1">
                    <span>Homebase</span>
                    <span className="text-[10px] text-[#64748B] font-normal">(SK Resmi)</span>
                  </label>
                  <input
                    type="text"
                    disabled
                    value={profileData.homebase}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] bg-[#F1F5F9] text-[#52647A] cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Data Kontak Editable */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="emailKetua"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    Email Institusi Resmi
                  </label>
                  <input
                    id="emailKetua"
                    type="email"
                    {...registerProfil("email")}
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white text-[#172B43] outline-none transition-all ${
                      errorsProfil.email
                        ? "border-red-500 focus:border-red-500 ring-1 ring-red-500/20"
                        : "border-[#C9D3DF] focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6]/20"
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
                    htmlFor="noHpKetua"
                    className="text-[11px] font-bold text-[#172B43] uppercase tracking-wide"
                  >
                    No. WhatsApp / HP Dinas
                  </label>
                  <input
                    id="noHpKetua"
                    type="text"
                    {...registerProfil("noHp")}
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white text-[#172B43] outline-none transition-all ${
                      errorsProfil.noHp
                        ? "border-red-500 focus:border-red-500 ring-1 ring-red-500/20"
                        : "border-[#C9D3DF] focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6]/20"
                    }`}
                  />
                  {errorsProfil.noHp && (
                    <span className="text-[11px] text-red-500 font-medium">
                      {errorsProfil.noHp.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-[#E4E9F0]">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#C9D3DF] text-xs font-bold text-[#52647A] rounded-lg transition-colors cursor-pointer"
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

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#172B43] text-white px-4 py-3 rounded-xl shadow-lg border border-white/10 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

