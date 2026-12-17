"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Save,
  Send,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ProposalProgressStepper } from "@/components/shared/ProposalProgressStepper";
import {
  DEFAULT_REVISI_DATA,
  type RevisiProposalData,
} from "@/lib/data/dosen-revisi-data";
import { type StepperStep } from "@/lib/data/dosen-detail-proposal-data";
import {
  revisiProposalSchema,
  type RevisiProposalFormValues,
} from "@/lib/schemas/revisi";
import { cn } from "@/lib/utils";

const STEPPER_REVISI: StepperStep[] = [
  { order: "Tahap 1", name: "Pengajuan Draf", meta: "Selesai", state: "completed" },
  { order: "Tahap 2", name: "Verifikasi Kaprodi", meta: "Selesai", state: "completed" },
  { order: "Tahap 3", name: "Verifikasi Admin", meta: "Selesai", state: "completed" },
  { order: "Tahap 4", name: "Penilaian Reviewer", meta: "Perlu Revisi", state: "current", highlight: true },
  { order: "Tahap 5", name: "Keputusan LPPM", meta: "Menunggu", state: "pending" },
  { order: "Tahap 6", name: "SK / ST & Selesai", meta: "Menunggu", state: "pending" },
];

interface RevisiProposalFormProps {
  initialData?: RevisiProposalData;
}

export function RevisiProposalForm({
  initialData = DEFAULT_REVISI_DATA,
}: RevisiProposalFormProps) {
  const router = useRouter();
  const [data, setData] = React.useState<RevisiProposalData>({
    ...initialData,
    code: "—",
    title: "Memuat proposal perlu revisi...",
    scheme: "—",
    reviewerNotes: [],
    defaultDriveLink: "",
  });
  const [targetId, setTargetId] = React.useState<string | null>(null);
  const [memuat, setMemuat] = React.useState<boolean>(true);

  // Data asli: proposal milik dosen berstatus PERLU_REVISI + catatan reviewer
  // (endpoint khusus pengusul — nama reviewer tidak dibuka/blinding).
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const requestedId =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("id")
            : null;
        const rList = await fetch("/api/proposal?per=100");
        const bList = await rList.json();
        const props = (bList?.data?.proposals ?? []) as Array<{
          id: string; status?: string; judul?: string; jenis?: string;
          fieldTambahan?: Record<string, unknown> | null;
        }>;
        const target =
          (requestedId
            ? props.find((p) => p.id === requestedId && p.status === "PERLU_REVISI")
            : undefined) ??
          props.find((p) => p.status === "PERLU_REVISI");

        if (batal) return;
        if (!target) {
          setTargetId(null);
          return;
        }

        const rCat = await fetch(`/api/proposal/${target.id}/catatan-review`);
        const bCat = await rCat.json();
        const catatan = (bCat?.data?.catatan ?? []) as Array<{
          urutan: number; rekomendasi?: string | null; catatan?: string | null; tanggal?: string;
        }>;

        const notes = catatan.map((c) => ({
          id: "r" + c.urutan,
          reviewerTag: `Reviewer ${c.urutan}`,
          aspect: "Telaah substantif",
          statusText: c.rekomendasi ?? "Menunggu",
          statusVariant: "warning" as const,
          comment: c.catatan || "(tanpa catatan tertulis)",
          defaultResponse: "",
          hint: "Sebutkan halaman spesifik pada naskah perbaikan untuk memudahkan verifikasi reviewer.",
        }));

        const extra = target.fieldTambahan && typeof target.fieldTambahan === "object"
          ? target.fieldTambahan
          : {};
        const driveUrl = String(
          extra["Tautan Drive"] ?? extra["tautanDrive"] ?? extra["driveLink"] ?? ""
        );

        if (batal) return;
        setTargetId(target.id);
        setData({
          code: String(target.id).slice(0, 8).toUpperCase(),
          title: target.judul ?? "",
          scheme: target.jenis ?? "—",
          deadlineText: "Ikuti jadwal perbaikan LPPM",
          deadlineWarning:
            "Saat ini backend hanya mencatat transisi pengiriman ulang via POST /submit; pembaruan tautan Drive atau tanggapan tertulis belum tersimpan ke server.",
          reviewerNotes: notes,
          defaultDriveLink: driveUrl,
        });
      } catch {
        if (!batal) setTargetId(null);
      } finally {
        if (!batal) setMemuat(false);
      }
    })();
    return () => { batal = true; };
  }, []);
  const [modalState, setModalState] = React.useState<{
    isOpen: boolean;
    type: "draft" | "submit" | null;
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: null,
    title: "",
    message: "",
  });

  const hasNote2 = data.reviewerNotes.length > 1;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RevisiProposalFormValues>({
    resolver: zodResolver(revisiProposalSchema),
    defaultValues: {
      responseR1: data.reviewerNotes[0]?.defaultResponse || "",
      responseR2: hasNote2
        ? data.reviewerNotes[1]?.defaultResponse || ""
        : "Tidak ada catatan Reviewer 2",
      driveRevision: data.defaultDriveLink,
    },
    // Re-sync saat data asli selesai dimuat (RHF v7+ `values`).
    values: {
      responseR1: data.reviewerNotes[0]?.defaultResponse || "",
      responseR2: hasNote2
        ? data.reviewerNotes[1]?.defaultResponse || ""
        : "Tidak ada catatan Reviewer 2",
      driveRevision: data.defaultDriveLink,
    },
  });

  const handleSaveDraft = () => {
    setModalState({
      isOpen: true,
      type: "draft",
      title: "Penyimpanan Draf Revisi Belum Tersedia",
      message: "Endpoint backend untuk menyimpan draf revisi (PUT /api/proposal/[id]) belum tersedia. Gunakan tombol kirim jika naskah sudah siap dikirim ulang.",
    });
  };

  const onSubmit = async (_nilai: RevisiProposalFormValues) => {
    void _nilai;
    if (!targetId) {
      setModalState({
        isOpen: true,
        type: "draft",
        title: "Tidak Ada Proposal Berstatus Perlu Revisi",
        message: "Saat ini tidak ada usulan Anda yang berstatus PERLU_REVISI untuk dikirim ulang.",
      });
      return;
    }

    try {
      const res = await fetch(`/api/proposal/${targetId}/submit`, {
        method: "POST",
        credentials: "include",
      });
      const body = await res.json();
      if (body?.status !== "success") {
        setModalState({
          isOpen: true,
          type: "draft",
          title: "Pengiriman Revisi Gagal",
          message: body?.detail ?? `Gagal mengirim ulang proposal (status ${res.status}).`,
        });
        return;
      }

      setModalState({
        isOpen: true,
        type: "submit",
        title: "Naskah Revisi Berhasil Dikirim",
        message: `Proposal ${data.code} berhasil dikirim ulang ke alur verifikasi Kaprodi & Admin LPPM.`,
      });
    } catch (e) {
      setModalState({
        isOpen: true,
        type: "draft",
        title: "Gagal Menghubungi Server",
        message: String(e).slice(0, 120),
      });
    }
  };

  const closeModal = () => {
    const wasSubmit = modalState.type === "submit";
    setModalState((prev) => ({ ...prev, isOpen: false }));
    if (wasSubmit && targetId) {
      router.push(`/dosen/proposal/${targetId}`);
    }
  };

  if (memuat) {
    return (
      <div className="flex flex-col gap-4 py-12 text-center font-montserrat text-sm text-[#52647A]">
        Memuat data proposal yang memerlukan revisi...
      </div>
    );
  }

  if (!targetId) {
    return (
      <div className="flex flex-col gap-5 pb-16 font-montserrat max-w-[900px] mx-auto w-full">
        <Link
          href="/dosen/proposal"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#043975] hover:text-[#0384D6] transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Proposal</span>
        </Link>
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-8 text-center shadow-xs flex flex-col items-center gap-3">
          <FileCheck2 className="w-10 h-10 text-[#043975]" />
          <h1 className="text-lg font-bold text-[#043975]">
            Tidak Ada Proposal Berstatus Perlu Revisi
          </h1>
          <p className="text-xs text-[#52647A] max-w-md leading-relaxed">
            Saat ini tidak ada usulan Anda yang berstatus PERLU_REVISI. Formulir tindak lanjut revisi hanya aktif ketika Kaprodi, Admin, atau Reviewer meminta perbaikan naskah.
          </p>
          <Link
            href="/dosen/proposal"
            className="mt-2 px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Lihat Daftar Proposal Saya
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[1360px] mx-auto w-full">
      {/* Tombol Navigasi Kembali */}
      <div className="flex items-center justify-between">
        <Link
          href={`/dosen/proposal/${targetId}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#043975] hover:text-[#0384D6] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Detail Proposal</span>
        </Link>
      </div>

      {/* Stepper Card Progres Usulan Proposal */}
      <ProposalProgressStepper
        steps={STEPPER_REVISI}
        subtitle="Tahap saat ini: perbaikan naskah berdasarkan catatan evaluasi."
      />

      {/* Header Judul Formulir */}
      <div>
        <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
          Formulir Tindak Lanjut Revisi Proposal
        </h1>
        <p className="text-[13px] text-[#52647A] mt-1">
          Proposal:{" "}
          <strong className="text-[#172B43]">
            {data.code} · {data.title}
          </strong>
        </p>
      </div>

      {/* Alert Batas Waktu Revisi */}
      <div className="bg-[#FFF5D6] border border-[#F5D075] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
        <AlertCircle className="w-5 h-5 text-[#704B00] shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5">
          <strong className="text-[#704B00] text-[13px] font-bold">
            Batas Waktu Pengunggahan Revisi: {data.deadlineText}
          </strong>
          <p className="text-[12px] text-[#704B00] leading-relaxed">
            {data.deadlineWarning}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {/* PANEL 1: Tanggapan Catatan Evaluasi / Reviewer 1 */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA]">
            <h2 className="text-[14px] font-bold text-[#043975] uppercase tracking-wide">
              1. Tanggapan atas Catatan {data.reviewerNotes[0]?.reviewerTag ?? "Evaluasi"} (
              {data.reviewerNotes[0]?.aspect ?? "Telaah substantif"})
            </h2>
          </div>
          <div className="p-6 flex flex-col gap-5">
            {data.reviewerNotes[0] && (
              <div className="border border-[#C9D3DF] rounded-xl p-4 bg-[#F4F6F9] flex flex-col gap-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[12px] font-bold text-[#043975]">
                    Catatan Asli {data.reviewerNotes[0].reviewerTag}:
                  </span>
                  <StatusBadge
                    variant={data.reviewerNotes[0].statusVariant}
                  >
                    {data.reviewerNotes[0].statusText}
                  </StatusBadge>
                </div>
                <div className="text-[13px] text-[#172B43] leading-relaxed bg-white p-3.5 rounded-lg border border-[#C9D3DF] italic">
                  {data.reviewerNotes[0].comment}
                </div>
              </div>
            )}

            {/* Input Tanggapan Dosen */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="responseR1"
                className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide"
              >
                Tanggapan & Penjelasan Perbaikan Dosen{" "}
                <span className="text-[#B42318]">*</span>
              </label>
              <textarea
                id="responseR1"
                rows={4}
                {...register("responseR1")}
                placeholder="Jelaskan secara spesifik perbaikan yang telah dilakukan dan nomor halaman pada naskah revisi..."
                className={cn(
                  "w-full text-[13px] p-3.5 border rounded-lg bg-white text-[#172B43] outline-none transition-all resize-y font-montserrat",
                  errors.responseR1
                    ? "border-[#B42318] focus:border-[#B42318] ring-2 ring-[#B42318]/15"
                    : "border-[#C9D3DF] focus:border-[#0384D6]"
                )}
              />
              {errors.responseR1 ? (
                <span className="text-[11px] text-[#B42318] font-medium">
                  {errors.responseR1.message}
                </span>
              ) : (
                <span className="text-[11px] text-[#52647A]">
                  {data.reviewerNotes[0]?.hint ?? "Jelaskan perubahan yang dilakukan sebelum mengirim ulang proposal."}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* PANEL 2: Tanggapan Reviewer 2 (hanya jika catatan ke-2 ada) */}
        {hasNote2 && (
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA]">
            <h2 className="text-[14px] font-bold text-[#043975] uppercase tracking-wide">
              2. Tanggapan atas Catatan {data.reviewerNotes[1].reviewerTag} (
              {data.reviewerNotes[1].aspect})
            </h2>
          </div>
          <div className="p-6 flex flex-col gap-5">
            <div className="border border-[#C9D3DF] rounded-xl p-4 bg-[#F4F6F9] flex flex-col gap-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-[#043975]">
                  Catatan Asli {data.reviewerNotes[1].reviewerTag}:
                </span>
                <StatusBadge
                  variant={data.reviewerNotes[1].statusVariant}
                >
                  {data.reviewerNotes[1].statusText}
                </StatusBadge>
              </div>
              <div className="text-[13px] text-[#172B43] leading-relaxed bg-white p-3.5 rounded-lg border border-[#C9D3DF] italic">
                {data.reviewerNotes[1].comment}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="responseR2"
                className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide"
              >
                Tanggapan & Penjelasan Perbaikan Dosen{" "}
                <span className="text-[#B42318]">*</span>
              </label>
              <textarea
                id="responseR2"
                rows={4}
                {...register("responseR2")}
                placeholder="Jelaskan penyesuaian rincian perbaikan yang telah dilakukan..."
                className={cn(
                  "w-full text-[13px] p-3.5 border rounded-lg bg-white text-[#172B43] outline-none transition-all resize-y font-montserrat",
                  errors.responseR2
                    ? "border-[#B42318] focus:border-[#B42318] ring-2 ring-[#B42318]/15"
                    : "border-[#C9D3DF] focus:border-[#0384D6]"
                )}
              />
              {errors.responseR2 ? (
                <span className="text-[11px] text-[#B42318] font-medium">
                  {errors.responseR2.message}
                </span>
              ) : (
                <span className="text-[11px] text-[#52647A]">
                  {data.reviewerNotes[1].hint}
                </span>
              )}
            </div>
          </div>
        </div>
        )}

        {/* PANEL 3: Tautan Dokumen Naskah Revisi (Google Drive Link) */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA]">
            <h2 className="text-[14px] font-bold text-[#043975] uppercase tracking-wide">
              3. Tautan Dokumen Naskah Revisi (Google Drive Link)
            </h2>
          </div>
          <div className="p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="driveRevision"
                className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide"
              >
                Tautan Google Drive Dokumen Proposal Revisi (PDF){" "}
                <span className="text-[#B42318]">*</span>
              </label>
              <input
                id="driveRevision"
                type="url"
                {...register("driveRevision")}
                placeholder="https://drive.google.com/file/d/..."
                className={cn(
                  "w-full text-[13px] px-3.5 py-2.5 border rounded-lg bg-white text-[#172B43] outline-none transition-all font-montserrat",
                  errors.driveRevision
                    ? "border-[#B42318] focus:border-[#B42318] ring-2 ring-[#B42318]/15"
                    : "border-[#C9D3DF] focus:border-[#0384D6]"
                )}
              />
              {errors.driveRevision ? (
                <span className="text-[11px] text-[#B42318] font-medium">
                  {errors.driveRevision.message}
                </span>
              ) : (
                <span className="text-[11px] text-[#52647A]">
                  Pastikan hak akses tetap disetel:{" "}
                  <strong className="text-[#172B43]">
                    &quot;Anyone with the link can view&quot;
                  </strong>
                  .
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Footer Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-[#C9D3DF]">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Draf Revisi</span>
          </button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              href={targetId ? `/dosen/proposal/${targetId}` : "/dosen/proposal"}
              className="w-1/2 sm:w-auto inline-flex items-center justify-center px-5 py-2.5 border border-[#C9D3DF] text-[#52647A] hover:bg-[#F4F6F9] text-xs font-semibold rounded-lg transition-colors"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting || !targetId}
              className="w-1/2 sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? "Mengirim..." : "Kirim Naskah Revisi ke Reviewer & LPPM"}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Modal Dialog Umpan Balik */}
      {modalState.isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#043975]/45 backdrop-blur-[2px] p-4"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-2xl max-w-[500px] w-full p-6 sm:p-7 shadow-lg flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                  modalState.type === "submit"
                    ? "bg-[#EAF5EF] text-[#176443]"
                    : "bg-[#EAF3FA] text-[#043975]"
                )}
              >
                {modalState.type === "submit" ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <FileCheck2 className="w-6 h-6" />
                )}
              </div>
              <h3 className="text-[16px] font-bold text-[#043975]">
                {modalState.title}
              </h3>
            </div>

            <p className="text-[13px] text-[#52647A] leading-relaxed">
              {modalState.message}
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className="px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                {modalState.type === "submit"
                  ? "Ke Detail Proposal"
                  : "Tutup & Lanjutkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

