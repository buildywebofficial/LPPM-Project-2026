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

interface FormFieldConfigBackend {
  id: string;
  label: string;
  tipeInput: string;
  wajib: boolean;
  opsi?: { pilihan?: string[] } | string[] | null;
}

function ambilPilihan(opsi?: FormFieldConfigBackend["opsi"]): string[] {
  if (Array.isArray(opsi)) return opsi;
  if (opsi && Array.isArray(opsi.pilihan)) return opsi.pilihan;
  return [];
}

function PengajuanProposalForm() {
  const router = useRouter();
  const [showSuccessModal, setShowSuccessModal] = React.useState(false);
  const [kodeUsulan, setKodeUsulan] = React.useState("");
  const [dynamicFields, setDynamicFields] = React.useState<FormFieldConfigBackend[]>([]);
  const [dynamicValues, setDynamicValues] = React.useState<Record<string, string>>({});

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProposalSubmissionFormData>({
    resolver: zodResolver(proposalSubmissionSchema),
    defaultValues: {
      kategori: "penelitian",
      judul_proposal: "",
      jenis_pendanaan: "Hibah Internal",
      members: [],
      drive_link: "",
      total_rab: "",
      tgl_mulai: "2026-04-01",
      tgl_selesai: "2026-11-30",
      target_luaran: "sinta3",
      nama_jurnal_target: "",
    },
  });

  const watchKategori = watch("kategori");

  // Muat field dinamis M8 dari backend setiap kali skema (kategori) berubah.
  React.useEffect(() => {
    let batal = false;
    const jenis = watchKategori.toUpperCase();
    (async () => {
      try {
        const res = await fetch(`/api/admin/form-field?jenis=${jenis}`);
        const body = await res.json();
        if (batal || body?.status !== "success") return;
        const fields = (body.data?.fields ?? []) as FormFieldConfigBackend[];
        setDynamicFields(fields);
        setDynamicValues((prev) => {
          const next: Record<string, string> = {};
          for (const f of fields) {
            const pilihan = ambilPilihan(f.opsi);
            next[f.label] = prev[f.label] ?? (f.tipeInput === "select" && pilihan.length ? pilihan[0] : "");
          }
          return next;
        });
      } catch {
        if (!batal) setDynamicFields([]);
      }
    })();
    return () => { batal = true; };
  }, [watchKategori]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "members",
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
        text: "Peringatan: Tanggal selesai tidak boleh mendahului tanggal mulai!",
        isWarning: true,
      };
    }

    // Peringatan jika melebihi 30 November
    const isExceedingNovember =
      dSelesai.getMonth() === 11 ||
      dSelesai.getFullYear() > dMulai.getFullYear();

    let months =
      (dSelesai.getFullYear() - dMulai.getFullYear()) * 12 +
      (dSelesai.getMonth() - dMulai.getMonth()) +
      1;
    if (months < 1) months = 1;

    const strMulai = MONTH_NAMES[dMulai.getMonth()];
    const strSelesai = MONTH_NAMES[dSelesai.getMonth()];
    const tahunSelesai = dSelesai.getFullYear();

    return {
      text: `${months} Bulan (${strMulai} – ${strSelesai} ${tahunSelesai})`,
      isWarning: isExceedingNovember,
      warningText: isExceedingNovember
        ? "Peringatan: Seluruh riset wajib selesai sebelum Desember (maksimal akhir November tahun berjalan)!"
        : undefined,
    };
  }, [watchTglMulai, watchTglSelesai]);

  const simpanProposal = async (data: ProposalSubmissionFormData, submitLangsung: boolean) => {
    try {
      const jenis = data.kategori.toUpperCase();
      const [rPer, rMe, rCfg] = await Promise.all([
        fetch("/api/rekap/periode"),
        fetch("/api/auth/me", { credentials: "include" }),
        fetch(`/api/admin/form-field?jenis=${jenis}`),
      ]);
      const [bPer, bMe, bCfg] = await Promise.all([
        rPer.json(),
        rMe.json(),
        rCfg.json(),
      ]);
      const periode = ((bPer?.data?.periode ?? []) as Array<{ id: string; isActive: boolean }>)
        .find((p) => p.isActive);
      const programStudiId =
        bMe?.data?.user?.programStudi?.id ??
        bMe?.data?.user?.programStudiId;

      if (!periode || !programStudiId) {
        toast.error("Gagal Menyiapkan Pengajuan", {
          description: "Periode aktif atau program studi akun Anda tidak ditemukan.",
        });
        return;
      }

      const anggaran = Number(data.total_rab.replace(/[^0-9]/g, "")) || undefined;
      const konfig = ((bCfg?.data?.fields ?? []) as FormFieldConfigBackend[]).filter(
        (f) => f.label
      );
      const padanan: Record<string, string> = {
        "Target Luaran": data.target_luaran,
        "Nama Jurnal Target": data.nama_jurnal_target ?? "",
        "Tautan Drive": data.drive_link,
        "Jenis Pendanaan": data.jenis_pendanaan,
      };

      const fieldTambahan: Record<string, string | number> = {};
      for (const f of konfig) {
        const pilihan = ambilPilihan(f.opsi);
        const raw = (dynamicValues[f.label] ?? padanan[f.label] ?? "").trim();
        if (f.wajib && !raw) {
          toast.error("Kolom Dinamis Wajib Diisi", {
            description: `Field "${f.label}" wajib dilengkapi sebelum mengirim usulan.`,
          });
          return;
        }
        if (f.tipeInput === "select" && pilihan.length) {
          fieldTambahan[f.label] = pilihan.includes(raw) ? raw : pilihan[0];
        } else if (f.tipeInput === "number" && raw !== "") {
          fieldTambahan[f.label] = Number(raw);
        } else if (raw !== "") {
          fieldTambahan[f.label] = raw;
        }
      }

      const res = await fetch("/api/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          judul: data.judul_proposal,
          jenis,
          programStudiId,
          periodeId: periode.id,
          anggaran,
          fieldTambahan,
        }),
      });
      const body = await res.json();
      if (body?.status !== "success") {
        toast.error("Pengajuan Ditolak", {
          description: body?.detail ?? `Status ${res.status}`,
        });
        return;
      }

      const idBaru = body?.data?.proposal?.id as string | undefined;
      if (idBaru && data.members.length > 0) {
        // Tambahkan anggota tim yang diisi ke backend (/api/proposal/[id]/anggota).
        const gagalAnggota: string[] = [];
        for (const m of data.members) {
          const nidn = m.nidn.trim();
          if (!nidn) continue;
          try {
            const rAng = await fetch(`/api/proposal/${idBaru}/anggota`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ nidn }),
            });
            const bAng = await rAng.json().catch(() => null);
            if (!rAng.ok || bAng?.status !== "success") {
              gagalAnggota.push(`${nidn} (${bAng?.detail ?? `HTTP ${rAng.status}`})`);
            }
          } catch {
            gagalAnggota.push(nidn);
          }
        }
        if (gagalAnggota.length > 0) {
          toast.warning("Sebagian Anggota Tidak Ditambahkan", {
            description: `Proposal tersimpan, namun anggota berikut gagal ditambahkan: ${gagalAnggota.join(", ")}.`,
          });
        }
      }

      try {
        localStorage.setItem(
          "lppm_last_submitted_proposal",
          JSON.stringify({ id: idBaru, judul: data.judul_proposal })
        );
      } catch (e) {
        console.warn("Storage warning:", e);
      }

      if (!submitLangsung) {
        toast.success("Draf Berhasil Disimpan", {
          description: "Usulan tersimpan di database dengan status DRAFT.",
        });
        router.push(idBaru ? `/dosen/proposal/${idBaru}` : "/dosen/proposal");
        return;
      }

      if (idBaru) {
        const resSubmit = await fetch(`/api/proposal/${idBaru}/submit`, {
          method: "POST",
          credentials: "include",
        });
        const bodySubmit = await resSubmit.json();
        if (bodySubmit?.status !== "success") {
          toast.error("Tersimpan sebagai Draft, Gagal Kirim", {
            description: bodySubmit?.detail ?? `Status ${resSubmit.status}`,
          });
          return;
        }
        setKodeUsulan(String(idBaru).slice(0, 8).toUpperCase());
      }
      setShowSuccessModal(true);
    } catch (e) {
      toast.error("Gagal Mengirim", { description: String(e).slice(0, 120) });
    }
  };

  const handleSaveDraft = handleSubmit((data) => simpanProposal(data, false));
  const onSubmit = (data: ProposalSubmissionFormData) => simpanProposal(data, true);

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

            {/* Field Dinamis Terkonfigurasi Admin LPPM (M8) */}
            {dynamicFields.length > 0 && (
              <div className="pt-4 border-t border-[#E4E9F0] grid grid-cols-1 sm:grid-cols-2 gap-4">
                {dynamicFields.map((f) => {
                  const pilihan = ambilPilihan(f.opsi);
                  const val = dynamicValues[f.label] ?? "";
                  return (
                    <div key={f.id} className="flex flex-col gap-1.5">
                      <label
                        htmlFor={`dyn-${f.id}`}
                        className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                      >
                        {f.label} {f.wajib && <span className="text-red-600">*</span>}
                      </label>
                      {f.tipeInput === "select" && pilihan.length > 0 ? (
                        <select
                          id={`dyn-${f.id}`}
                          value={val}
                          onChange={(e) =>
                            setDynamicValues((prev) => ({ ...prev, [f.label]: e.target.value }))
                          }
                          className="w-full text-[13px] p-2.5 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6] cursor-pointer"
                        >
                          {pilihan.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : f.tipeInput === "textarea" ? (
                        <textarea
                          id={`dyn-${f.id}`}
                          rows={2}
                          value={val}
                          onChange={(e) =>
                            setDynamicValues((prev) => ({ ...prev, [f.label]: e.target.value }))
                          }
                          placeholder={`Isi ${f.label.toLowerCase()}...`}
                          className="w-full text-[13px] p-2.5 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                        />
                      ) : (
                        <input
                          id={`dyn-${f.id}`}
                          type={f.tipeInput === "number" || f.tipeInput === "date" ? f.tipeInput : "text"}
                          value={val}
                          onChange={(e) =>
                            setDynamicValues((prev) => ({ ...prev, [f.label]: e.target.value }))
                          }
                          placeholder={`Isi ${f.label.toLowerCase()}...`}
                          className="w-full text-[13px] px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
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

          <div className="p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-[#043975]" />
                <span className="text-[14px] font-bold text-[#043975]">
                  Anggota Tim Pengusul
                </span>
                <span className="text-[12px] text-[#52647A] font-medium">
                  ({fields.length} anggota)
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
                <span>Tambah Anggota</span>
              </button>
            </div>

            {/* List Anggota Dinamis */}
            <div className="flex flex-col gap-3 mt-1">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
                    {index + 1}
                  </div>

                  <input
                    type="text"
                    {...register(`members.${index}.nidn` as const)}
                    placeholder="NIM / NIDN"
                    className="flex-1 text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                  />

                  <input
                    type="text"
                    {...register(`members.${index}.name` as const)}
                    placeholder="Nama lengkap anggota"
                    className="flex-[1.5] text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                  />

                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="p-2 text-[#52647A] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    title="Hapus anggota"
                    aria-label={`Hapus anggota ${index + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <p className="text-[12px] text-[#52647A] mt-2">
              Masukkan NIM / NIDN dan nama lengkap setiap anggota tim pengusul.
            </p>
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
                . Tautan yang berstatus terbatas (*restricted*) akan menghambat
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
                  placeholder="Contoh: 14500000"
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

            {/* Jadwal Pelaksanaan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="tgl_mulai"
                  className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                >
                  Tanggal Mulai Pelaksanaan{" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  id="tgl_mulai"
                  {...register("tgl_mulai")}
                  className="w-full text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                />
                <span className="text-[11px] text-[#52647A]">
                  Awal siklus pelaksanaan riset.
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="tgl_selesai"
                  className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                >
                  Tanggal Selesai Pelaksanaan{" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  id="tgl_selesai"
                  max="2026-11-30"
                  {...register("tgl_selesai")}
                  className="w-full text-[13px] px-3.5 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6]"
                />
                <span className="text-[11px] text-[#52647A]">
                  Wajib selesai sebelum Desember (maksimal akhir November tahun berjalan).
                </span>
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
                  <option value="sinta2">
                    Artikel Jurnal Nasional SINTA 2
                  </option>
                  <option value="sinta3">
                    Artikel Jurnal Nasional SINTA 3
                  </option>
                  <option value="sinta4">
                    Artikel Jurnal Nasional SINTA 4
                  </option>
                  <option value="hki">
                    Hak Cipta Perangkat Lunak / Paten Sederhana
                  </option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="nama_jurnal_target"
                  className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#52647A]"
                >
                  Rencana Jurnal Sasaran{" "}
                  {watchKategori === "penelitian" ? (
                    <span className="text-red-600">*</span>
                  ) : (
                    <span className="font-normal text-[#8E9BAE] normal-case">
                      (Opsional)
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  id="nama_jurnal_target"
                  placeholder="Contoh: Jurnal Teknologi & Sistem Komputer (SINTA 3)"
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
            disabled={isSubmitting}
            onClick={handleSaveDraft}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>Simpan sebagai Draf</span>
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
              Proposal usulan berhasil dikirimkan ke Ketua Program Studi untuk
              verifikasi kesesuaian roadmap keilmuan dan beban akademik.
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
