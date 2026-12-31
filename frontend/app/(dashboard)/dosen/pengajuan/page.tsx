"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Users,
  Plus,
  Trash2,
  AlertTriangle,
  Save,
  CheckCircle2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  proposalSubmissionSchema,
  type ProposalSubmissionFormData,
} from "@/lib/schemas/proposal";
import { cn } from "@/lib/utils";
import { ModernDatePicker, ModernDateRangePicker } from "@/components/shared/DatePicker";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function PengajuanProposalForm() {
  const router = useRouter();
  const [showSuccessModal, setShowSuccessModal] = React.useState(false);
  const [kodeUsulan, setKodeUsulan] = React.useState("");
  const [isSavingDraft, setIsSavingDraft] = React.useState(false);

  React.useEffect(() => {
    document.title = "Ajukan Proposal Baru · LPPM STIKOM PGRI Banyuwangi";
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProposalSubmissionFormData>({
    resolver: zodResolver(proposalSubmissionSchema),
    defaultValues: {
      kategori: "penelitian",
      judul_proposal: "",
      abstrak: "",
      jenis_pendanaan: "Hibah Internal",
      members: [],
      student_members: [],
      drive_link: "",
      total_rab: "",
      tgl_mulai: "",
      tgl_selesai: "",
      target_luaran: "sinta3",
      nama_jurnal_target: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "members",
  });

  const {
    fields: studentFields,
    append: appendStudent,
    remove: removeStudent,
  } = useFieldArray({
    control,
    name: "student_members",
  });

  const watchTglMulai = watch("tgl_mulai");
  const watchTglSelesai = watch("tgl_selesai");
  const watchDriveLink = watch("drive_link");

  // Kalkulasi durasi riset otomatis
  const durationInfo = React.useMemo(() => {
    if (!watchTglMulai || !watchTglSelesai) {
      return { text: "Pilih tanggal mulai & selesai", isWarning: false };
    }

    const dMulai = new Date(watchTglMulai + "T00:00:00");
    const dSelesai = new Date(watchTglSelesai + "T00:00:00");

    if (dSelesai < dMulai) {
      return {
        text: "Tanggal selesai tidak boleh mendahului tanggal mulai!",
        isWarning: true,
        warningText: "Periksa kembali tanggal mulai dan tanggal selesai pelaksanaan.",
      };
    }

    let months =
      (dSelesai.getFullYear() - dMulai.getFullYear()) * 12 +
      (dSelesai.getMonth() - dMulai.getMonth()) +
      1;
    if (months < 1) months = 1;

    const strMulai = MONTH_NAMES[dMulai.getMonth()];
    const strSelesai = MONTH_NAMES[dSelesai.getMonth()];
    const tahunMulai = dMulai.getFullYear();
    const tahunSelesai = dSelesai.getFullYear();
    const rentang =
      tahunMulai === tahunSelesai
        ? `${strMulai} – ${strSelesai} ${tahunSelesai}`
        : `${strMulai} ${tahunMulai} – ${strSelesai} ${tahunSelesai}`;

    return {
      text: `${months} Bulan (${rentang})`,
      isWarning: false,
      warningText: undefined,
    };
  }, [watchTglMulai, watchTglSelesai]);

  const kirimProposal = async (
    data: ProposalSubmissionFormData,
    ajukanLangsung: boolean
  ) => {
    // Ambil periode aktif + prodi pengusul dari /api/auth/me (fallback proposal terakhir).
    const [rPer, rMe, rProp] = await Promise.all([
      fetch("/api/rekap/periode"),
      fetch("/api/auth/me", { credentials: "include" }),
      fetch("/api/proposal?per=1"),
    ]);
    const [bPer, bMe, bProp] = await Promise.all([rPer.json(), rMe.json(), rProp.json()]);
    const periode = ((bPer?.data?.periode ?? []) as Array<{ id: string; isActive: boolean }>)
      .find((p) => p.isActive);
    const programStudiId =
      bMe?.data?.user?.programStudi?.id ??
      bProp?.data?.proposals?.[0]?.programStudiId ??
      bPer?.data?.programStudiId;

    if (!periode || !programStudiId) {
      toast.error("Gagal Menyiapkan Pengajuan", {
        description: "Periode aktif atau program studi tidak ditemukan.",
      });
      return null;
    }

    const anggaran = Number((data.total_rab || "").replace(/[^0-9]/g, "")) || undefined;

    // fieldTambahan harus tepat berisi field terdaftar untuk jenis ini
    // (backend menolak key di luar konfig dan mewajibkan field ber-flag wajib).
    const jenis = (data.kategori || "penelitian").toUpperCase();
    const rCfg = await fetch(`/api/admin/form-field?jenis=${jenis}`);
    const bCfg = await rCfg.json();
    const konfig = (bCfg?.data?.fields ?? []).filter(
      (f: { jenisProposal: string }) => f.jenisProposal === jenis
    );
    const padanan: Record<string, string> = {
      "Target Luaran": data.target_luaran || "",
      "Nama Jurnal Target": data.nama_jurnal_target || "",
      "Tautan Drive": data.drive_link || "",
      "Jenis Pendanaan": data.jenis_pendanaan || "Hibah Internal",
    };
    const fieldTambahan: Record<string, unknown> = {
      "Tautan Drive": data.drive_link || "",
      "Jenis Pendanaan": data.jenis_pendanaan || "Hibah Internal",
      "Target Luaran": data.target_luaran || "",
      "Nama Jurnal Target": data.nama_jurnal_target || "",
      "Tanggal Mulai": data.tgl_mulai || "",
      "Tanggal Selesai": data.tgl_selesai || "",
      Durasi: durationInfo.text,
      ...(data.members?.length
        ? {
            anggotaTim: data.members
              .filter((m) => m.nidn?.trim() || m.name?.trim())
              .map((m) => ({
                nidn: m.nidn.trim(),
                nama: m.name.trim(),
              })),
          }
        : {}),
      ...(data.student_members?.length
        ? {
            anggotaMahasiswa: data.student_members
              .filter((s) => s.nim?.trim() || s.name?.trim())
              .map((s) => ({
                nim: s.nim.trim(),
                nama: s.name.trim(),
                ...(s.prodi?.trim() ? { prodi: s.prodi.trim() } : {}),
              })),
          }
        : {}),
    };
    for (const f of konfig) {
      if (fieldTambahan[f.label] !== undefined) continue;
      const opsiArr = Array.isArray(f.opsi)
        ? f.opsi
        : Array.isArray(f.opsi?.pilihan)
          ? f.opsi.pilihan
          : [];
      if (f.tipeInput === "select" && opsiArr.length) {
        fieldTambahan[f.label] = padanan[f.label] ?? opsiArr[0];
      } else {
        fieldTambahan[f.label] = padanan[f.label] || (f.wajib ? "-" : "");
      }
    }

    const res = await fetch("/api/proposal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        judul: data.judul_proposal.trim(),
        jenis,
        programStudiId,
        periodeId: periode.id,
        ...(data.abstrak?.trim() ? { abstrak: data.abstrak.trim() } : {}),
        anggaran,
        fieldTambahan,
      }),
    });
    const body = await res.json();
    if (body?.status !== "success") {
      toast.error(ajukanLangsung ? "Pengajuan Ditolak" : "Gagal Menyimpan Draf", {
        description: body?.detail ?? `Status ${res.status}`,
      });
      return null;
    }

    const idBaru = body?.data?.proposal?.id;
    if (idBaru) {
      // Daftarkan anggota dosen yang punya NIDN terdaftar di DB (saat masih DRAFT)
      for (const m of data.members ?? []) {
        const nidnAnggota = m.nidn?.trim();
        if (!nidnAnggota) continue;
        const rAng = await fetch(`/api/proposal/${idBaru}/anggota`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ nidn: nidnAnggota }),
        });
        const bAng = await rAng.json().catch(() => null);
        if (!rAng.ok || bAng?.status !== "success") {
          toast.error("Gagal Menambahkan Anggota Dosen", {
            description: bAng?.detail ?? `NIDN ${nidnAnggota} ditolak server (Status ${rAng.status}). Usulan tersimpan sebagai draf.`,
          });
          return null;
        }
      }
      if (ajukanLangsung) {
        // Ajukan dari DRAFT -> MENUNGGU_VERIFIKASI_ADMIN
        const rSub = await fetch(`/api/proposal/${idBaru}/submit`, {
          method: "POST",
          credentials: "include",
        });
        const bSub = await rSub.json().catch(() => null);
        if (!rSub.ok || bSub?.status !== "success") {
          toast.error("Gagal Mengajukan Proposal", {
            description: bSub?.detail ?? `Status ${rSub.status}. Proposal tersimpan sebagai draf.`,
          });
          return null;
        }
      }
    }
    return idBaru as string | undefined;
  };

  const handleSaveDraft = async () => {
    const data = getValues();
    if (!data.judul_proposal || data.judul_proposal.trim().length < 5) {
      toast.error("Judul Proposal Belum Diisi", {
        description: "Isi judul proposal minimal 5 karakter sebelum menyimpan sebagai draf.",
      });
      return;
    }
    setIsSavingDraft(true);
    try {
      const idBaru = await kirimProposal(data, false);
      if (!idBaru) return;
      toast.success("Draf Berhasil Disimpan", {
        description:
          "Draf usulan proposal telah tersimpan di database. Anda dapat melanjutkannya kapan saja.",
      });
      router.push("/dosen/proposal");
    } catch (e) {
      toast.error("Gagal Menyimpan Draf", { description: String(e).slice(0, 120) });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const onSubmit = async (data: ProposalSubmissionFormData) => {
    try {
      const idBaru = await kirimProposal(data, true);
      if (!idBaru) return;
      try {
        localStorage.setItem(
          "lppm_last_submitted_proposal",
          JSON.stringify({ id: idBaru, judul: data.judul_proposal })
        );
      } catch (e) {
        console.warn("Storage warning:", e);
      }
      setKodeUsulan(String(idBaru).slice(0, 8).toUpperCase());
      setShowSuccessModal(true);
    } catch (e) {
      toast.error("Gagal Mengirim", { description: String(e).slice(0, 120) });
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-16 font-montserrat">
      {/* Header Halaman */}
      <div>
        <h1 className="text-[24px] font-bold text-[#043975] mb-1 tracking-tight">
          Formulir Pengajuan Usulan Hibah Internal
        </h1>
        <p className="text-[13px] text-[#52647A] leading-relaxed">
          Isi seluruh rincian usulan penelitian atau pengabdian masyarakat sesuai
          ketentuan Buku Panduan LPPM Edisi XI Tahun 2026.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {/* PANEL 1: IDENTITAS & SKEMA USULAN */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4.5 border-b border-[#C9D3DF] flex items-center justify-between gap-4 bg-white">
            <h2 className="text-[15px] font-bold text-[#043975]">
              1. Identitas Usulan & Skema Pendanaan
            </h2>
            <span className="text-[12px] text-[#52647A]">Tahap 1 dari 4</span>
          </div>

          <div className="p-6 flex flex-col gap-5">
            {/* Jenis Kegiatan */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]">
                Jenis Kegiatan <span className="text-red-600">*</span>
              </label>
              <div className="flex flex-wrap items-center gap-6 mt-1">
                <label className="flex items-center gap-2.5 text-[13px] font-semibold text-[#172B43] cursor-pointer">
                  <input
                    type="radio"
                    value="penelitian"
                    {...register("kategori")}
                    className="accent-[#043975] w-4 h-4 cursor-pointer"
                  />
                  <span>Penelitian</span>
                </label>
                <label className="flex items-center gap-2.5 text-[13px] font-semibold text-[#172B43] cursor-pointer">
                  <input
                    type="radio"
                    value="pengabdian"
                    {...register("kategori")}
                    className="accent-[#043975] w-4 h-4 cursor-pointer"
                  />
                  <span>Pengabdian Masyarakat</span>
                </label>
                <label className="flex items-center gap-2.5 text-[13px] font-semibold text-[#172B43] cursor-pointer">
                  <input
                    type="radio"
                    value="kkn"
                    {...register("kategori")}
                    className="accent-[#043975] w-4 h-4 cursor-pointer"
                  />
                  <span>KKN (Kuliah Kerja Nyata)</span>
                </label>
              </div>
              {errors.kategori && (
                <span className="text-xs text-red-600">
                  {errors.kategori.message}
                </span>
              )}
            </div>

            {/* Judul Proposal */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="judul_proposal"
                className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
              >
                Judul Usulan Proposal <span className="text-red-600">*</span>
              </label>
              <textarea
                id="judul_proposal"
                rows={3}
                {...register("judul_proposal")}
                placeholder="Tuliskan judul usulan penelitian, pengabdian, atau KKN secara spesifik dan jelas..."
                className={cn(
                  "w-full text-[13px] p-3 border rounded-lg bg-white text-[#172B43] focus:outline-none transition-colors resize-y min-h-[80px]",
                  errors.judul_proposal
                    ? "border-red-500 focus:border-red-600"
                    : "border-[#C9D3DF] focus:border-[#0384D6]"
                )}
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#52647A]">
                  Maksimal 20 kata, hindari singkatan tidak baku.
                </span>
                {errors.judul_proposal && (
                  <span className="text-xs text-red-600 font-medium">
                    {errors.judul_proposal.message}
                  </span>
                )}
              </div>
            </div>

            {/* Abstrak / Ringkasan Usulan */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="abstrak"
                className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
              >
                Abstrak / Ringkasan Usulan <span className="text-red-600">*</span>
              </label>
              <textarea
                id="abstrak"
                rows={4}
                {...register("abstrak")}
                placeholder="Uraikan secara singkat latar belakang, tujuan, metode, dan target luaran usulan Anda..."
                className={cn(
                  "w-full text-[13px] p-3 border rounded-lg bg-white text-[#172B43] focus:outline-none transition-colors resize-y min-h-[100px]",
                  errors.abstrak
                    ? "border-red-500 focus:border-red-600"
                    : "border-[#C9D3DF] focus:border-[#0384D6]"
                )}
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#52647A]">
                  Ringkasan ini akan ditampilkan pada lembar verifikasi keilmuan Kaprodi dan rekapitulasi Ketua LPPM.
                </span>
                {errors.abstrak && (
                  <span className="text-xs text-red-600 font-medium">
                    {errors.abstrak.message}
                  </span>
                )}
              </div>
            </div>

            {/* Jenis Pendanaan */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="jenis_pendanaan"
                className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
              >
                Jenis Pendanaan <span className="text-red-600">*</span>
              </label>
              <select
                id="jenis_pendanaan"
                {...register("jenis_pendanaan")}
                className="w-full text-[13px] p-2.5 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6] cursor-pointer"
              >
                <option value="Hibah Internal">Hibah Internal</option>
                <option value="Hibah Dikti">Hibah Dikti</option>
                <option value="Hibah Eksternal">Hibah Eksternal</option>
                <option value="Hibah Mandiri">Hibah Mandiri</option>
              </select>
            </div>
          </div>
        </div>

        {/* PANEL 2: TIM PENGUSUL */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4.5 border-b border-[#C9D3DF] flex items-center justify-between gap-4 bg-white">
            <h2 className="text-[15px] font-bold text-[#043975]">
              2. Tim Pengusul
            </h2>
            <span className="text-[12px] text-[#52647A]">Tahap 2 dari 4</span>
          </div>

          <div className="p-6 flex flex-col gap-6">
            {/* Bagian A: Anggota Dosen */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Users className="w-5 h-5 text-[#043975]" />
                  <span className="text-[14px] font-bold text-[#043975]">
                    Anggota Dosen
                  </span>
                  <span className="text-[12px] text-[#52647A] font-medium">
                    ({fields.length} dosen)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    append({
                      id: String(Date.now()),
                      nidn: "",
                      name: "",
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Dosen</span>
                </button>
              </div>

              {/* List Anggota Dosen */}
              <div className="flex flex-col gap-3 mt-1">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
                      {index + 1}
                    </div>

                    <input
                      type="text"
                      aria-label={`NIDN dosen anggota ${index + 1}`}
                      {...register(`members.${index}.nidn` as const)}
                      placeholder="NIDN Dosen"
                      className="flex-1 text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                    />

                    <input
                      type="text"
                      aria-label={`Nama lengkap dosen anggota ${index + 1}`}
                      {...register(`members.${index}.name` as const)}
                      placeholder="Nama lengkap dosen anggota"
                      className="flex-[1.5] text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                    />

                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="p-2 text-[#52647A] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0 self-end sm:self-auto"
                      title="Hapus anggota dosen"
                      aria-label={`Hapus anggota dosen ${index + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <p className="text-[12px] text-[#52647A]">
                Masukkan NIDN dan nama lengkap dosen anggota (di luar ketua pengusul).
              </p>
            </div>

            <div className="border-t border-[#E4E9F0]" />

            {/* Bagian B: Anggota Mahasiswa */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Users className="w-5 h-5 text-[#0384D6]" />
                  <span className="text-[14px] font-bold text-[#043975]">
                    Anggota Mahasiswa
                  </span>
                  <span className="text-[12px] text-[#52647A] font-medium">
                    ({studentFields.length} mahasiswa)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    appendStudent({
                      id: String(Date.now()),
                      nim: "",
                      name: "",
                      prodi: "Teknik Informatika",
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#0384D6] text-[#0384D6] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Mahasiswa</span>
                </button>
              </div>

              {/* List Anggota Mahasiswa */}
              <div className="flex flex-col gap-3 mt-1">
                {studentFields.map((field, index) => (
                  <div key={field.id} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {index + 1}
                    </div>

                    <input
                      type="text"
                      aria-label={`NIM mahasiswa ${index + 1}`}
                      {...register(`student_members.${index}.nim` as const)}
                      placeholder="NIM Mahasiswa"
                      className="flex-1 text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                    />

                    <input
                      type="text"
                      aria-label={`Nama lengkap mahasiswa ${index + 1}`}
                      {...register(`student_members.${index}.name` as const)}
                      placeholder="Nama lengkap mahasiswa"
                      className="flex-[1.3] text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                    />

                    <input
                      type="text"
                      aria-label={`Program studi mahasiswa ${index + 1}`}
                      {...register(`student_members.${index}.prodi` as const)}
                      placeholder="Prodi (mis. Teknik Informatika)"
                      className="flex-1 text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                    />

                    <button
                      type="button"
                      onClick={() => removeStudent(index)}
                      className="p-2 text-[#52647A] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0 self-end sm:self-auto"
                      title="Hapus anggota mahasiswa"
                      aria-label={`Hapus anggota mahasiswa ${index + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <p className="text-[12px] text-[#52647A]">
                Opsional. Data mahasiswa ini akan otomatis terisi pada Surat Tugas (ST) saat proposal lolos.
              </p>
            </div>
          </div>
        </div>

        {/* PANEL 3: TAUTAN DOKUMEN PROPOSAL GOOGLE DRIVE */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4.5 border-b border-[#C9D3DF] flex items-center justify-between gap-4 bg-white">
            <h2 className="text-[15px] font-bold text-[#043975]">
              3. Dokumen Usulan Proposal (Tautan Google Drive)
            </h2>
            <span className="text-[12px] text-[#52647A]">Tahap 3 dari 4</span>
          </div>

          <div className="p-6 flex flex-col gap-5">
            {/* Warning Box Google Drive */}
            <div className="bg-[#FFF5D6] border border-[#F5D075] rounded-xl p-4 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-[#854D0E] shrink-0 mt-0.5" />
              <div className="text-[12px] text-[#704B00] leading-relaxed">
                <strong className="block text-[13px] text-[#172B43] mb-0.5">
                  Pengaturan Izin Akses Tautan Google Drive
                </strong>
                Pastikan berkas dokumen PDF usulan proposal diunggah ke Google
                Drive institusi Anda dan disetel ke mode{" "}
                <strong>&ldquo;Anyone with the link can view&rdquo; (Viewer)</strong>
                . Tautan yang berstatus terbatas (<em>restricted</em>) akan menghambat
                proses telaah administratif oleh tim reviewer.
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="drive_link"
                className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
              >
                Tautan Berkas Proposal Lengkap (PDF){" "}
                <span className="text-red-600">*</span>
              </label>

              <input
                type="url"
                id="drive_link"
                {...register("drive_link")}
                placeholder="https://drive.google.com/file/d/..."
                className={cn(
                  "w-full text-[13px] px-3.5 py-2 border rounded-lg bg-white text-[#172B43] focus:outline-none transition-colors",
                  errors.drive_link
                    ? "border-red-500 focus:border-red-600"
                    : "border-[#C9D3DF] focus:border-[#0384D6]"
                )}
              />

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#52647A]">
                  Naskah lengkap memuat: Halaman Judul, Lembar Pengesahan, Bab 1
                  s/d Bab 4, RAB, dan Jadwal Kegiatan.
                </span>
                {errors.drive_link && (
                  <span className="text-xs text-red-600 font-medium">
                    {errors.drive_link.message}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PANEL 4: ANGGARAN & LUARAN WAJIB */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4.5 border-b border-[#C9D3DF] flex items-center justify-between gap-4 bg-white">
            <h2 className="text-[15px] font-bold text-[#043975]">
              4. Rencana Anggaran Biaya & Target Luaran
            </h2>
            <span className="text-[12px] text-[#52647A]">Tahap 4 dari 4</span>
          </div>

          <div className="p-6 flex flex-col gap-5">
            {/* Form Grid 2: RAB & Durasi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="total_rab"
                  className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                >
                  Total Usulan Anggaran (Rp){" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  id="total_rab"
                  {...register("total_rab")}
                  className={cn(
                    "w-full text-[13px] px-3.5 py-2 border rounded-lg bg-white text-[#172B43] focus:outline-none transition-colors",
                    errors.total_rab
                      ? "border-red-500"
                      : "border-[#C9D3DF] focus:border-[#0384D6]"
                  )}
                />
                <span className="text-[11px] text-[#52647A]">
                  Tidak boleh melebihi pagu maksimal skema (PTU: Rp 15.000.000).
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="durasi_riset"
                  className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                >
                  Durasi Pelaksanaan (Otomatis){" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  id="durasi_riset"
                  readOnly
                  value={durationInfo.text}
                  className={cn(
                    "w-full text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg font-semibold cursor-not-allowed bg-[#F4F6F9]",
                    durationInfo.isWarning
                      ? "text-red-600 font-bold"
                      : "text-[#043975]"
                  )}
                />
                <span
                  className={cn(
                    "text-[11px]",
                    durationInfo.isWarning ? "text-red-600 font-medium" : "text-[#52647A]"
                  )}
                >
                  {durationInfo.warningText ||
                    "Dihitung otomatis dari tanggal mulai dan tanggal selesai riset."}
                </span>
              </div>
            </div>

            {/* Jadwal Pelaksanaan — Modern Date & Range UI Kit */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]">
                  Pilih Cepat Rentang Pelaksanaan (Tanggal / Bulan / Tahun)
                </label>
                <ModernDateRangePicker
                  startDate={watchTglMulai || ""}
                  endDate={watchTglSelesai || ""}
                  error={Boolean(errors.tgl_mulai || errors.tgl_selesai)}
                  onChange={({ start, end }) => {
                    setValue("tgl_mulai", start, { shouldValidate: true, shouldDirty: true });
                    setValue("tgl_selesai", end, { shouldValidate: true, shouldDirty: true });
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="tgl_mulai"
                    className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                  >
                    Tanggal Mulai Pelaksanaan{" "}
                    <span className="text-red-600">*</span>
                  </label>
                  <input type="hidden" {...register("tgl_mulai")} />
                  <ModernDatePicker
                    id="tgl_mulai"
                    value={watchTglMulai || ""}
                    error={Boolean(errors.tgl_mulai)}
                    placeholder="Pilih tanggal mulai..."
                    onChange={(iso) =>
                      setValue("tgl_mulai", iso, { shouldValidate: true, shouldDirty: true })
                    }
                  />
                  {errors.tgl_mulai ? (
                    <span className="text-[11px] text-red-600 font-medium">
                      {errors.tgl_mulai.message}
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#52647A]">
                      Klik bulan/tahun di kalender untuk pindah cepat.
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="tgl_selesai"
                    className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                  >
                    Tanggal Selesai Pelaksanaan{" "}
                    <span className="text-red-600">*</span>
                  </label>
                  <input type="hidden" {...register("tgl_selesai")} />
                  <ModernDatePicker
                    id="tgl_selesai"
                    value={watchTglSelesai || ""}
                    minDate={watchTglMulai || undefined}
                    error={Boolean(errors.tgl_selesai)}
                    placeholder="Pilih tanggal selesai..."
                    onChange={(iso) =>
                      setValue("tgl_selesai", iso, { shouldValidate: true, shouldDirty: true })
                    }
                  />
                  {errors.tgl_selesai ? (
                    <span className="text-[11px] text-red-600 font-medium">
                      {errors.tgl_selesai.message}
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#52647A]">
                      Tanggal berakhirnya pelaksanaan kegiatan (minimal sama dengan tanggal mulai).
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Target Luaran & Jurnal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="target_luaran"
                  className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                >
                  Target Luaran Wajib <span className="text-red-600">*</span>
                </label>
                <select
                  id="target_luaran"
                  {...register("target_luaran")}
                  className="w-full text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6] cursor-pointer"
                >
                  <option value="scopus">
                    Jurnal Internasional Bereputasi (Scopus / WoS)
                  </option>
                  <option value="sinta1">
                    Artikel Jurnal Nasional SINTA 1
                  </option>
                  <option value="sinta2">
                    Artikel Jurnal Nasional SINTA 2
                  </option>
                  <option value="sinta3">
                    Artikel Jurnal Nasional SINTA 3
                  </option>
                  <option value="sinta4">
                    Artikel Jurnal Nasional SINTA 4
                  </option>
                  <option value="sinta56">
                    Artikel Jurnal Nasional SINTA 5 / 6
                  </option>
                  <option value="prosiding">
                    Prosiding Seminar Nasional / Internasional
                  </option>
                  <option value="hki">
                    Hak Cipta Perangkat Lunak / Paten Sederhana (HKI)
                  </option>
                  <option value="buku">
                    Buku Ajar / Monograf / Book Chapter (ISBN)
                  </option>
                  <option value="produk">
                    Produk / Teknologi Tepat Guna / Model
                  </option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="nama_jurnal_target"
                  className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                >
                  Rencana Jurnal Sasaran <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  id="nama_jurnal_target"
                  {...register("nama_jurnal_target")}
                  className={cn(
                    "w-full text-[13px] px-3.5 py-2 border rounded-lg bg-white text-[#172B43] focus:outline-none transition-colors",
                    errors.nama_jurnal_target
                      ? "border-red-500"
                      : "border-[#C9D3DF] focus:border-[#0384D6]"
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ACTION FOOTER BAR */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-5 border-t border-[#C9D3DF]">
          <button
            type="button"
            disabled={isSavingDraft || isSubmitting}
            onClick={handleSaveDraft}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{isSavingDraft ? "Menyimpan Draf..." : "Simpan sebagai Draf"}</span>
          </button>

          <div className="w-full sm:w-auto flex items-center gap-3">
            <Link
              href="/dosen/proposal"
              className="flex-1 sm:flex-none text-center px-4 py-2.5 border border-[#C9D3DF] text-[#172B43] hover:bg-[#F4F6F9] text-xs font-semibold rounded-lg transition-colors"
            >
              Batal
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors shadow-xs cursor-pointer disabled:opacity-70"
            >
              <span>Ajukan Proposal</span>
            </button>
          </div>
        </div>
      </form>

      {/* Modal Sukses Pengajuan */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-[#043975]/50 backdrop-blur-xs flex items-center justify-center z-[1000] p-4">
          <div className="bg-white border border-[#C9D3DF] rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in-0 zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[17px] font-bold text-[#043975] leading-snug">
                    Usulan Berhasil Dikirim
                  </h3>
                  <p className="text-[12px] text-[#52647A]">
                    Kode Usulan Sementara: {kodeUsulan || "—"}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-[13px] text-[#172B43] leading-relaxed mb-6">
              Proposal usulan berhasil dikirimkan ke Admin LPPM untuk verifikasi
              administratif sebelum diteruskan ke Ketua Program Studi.
            </p>

            <div className="flex items-center justify-end gap-3">
              <Link
                href="/dosen/proposal"
                className="px-4 py-2 bg-[#043975] text-white text-[13px] font-semibold rounded-lg hover:bg-[#032B59] transition-colors cursor-pointer"
              >
                Ke Daftar Usulan
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PengajuanProposalSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse font-montserrat">
      <div className="h-8 w-64 bg-[#E4E9F0] rounded" />
      <div className="h-4 w-96 bg-[#E4E9F0] rounded" />
      <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
      <div className="h-64 bg-white border border-[#C9D3DF] rounded-2xl" />
    </div>
  );
}

export default function PengajuanProposalPage() {
  return (
    <>
      <PengajuanProposalForm />
    </>
  );
}
