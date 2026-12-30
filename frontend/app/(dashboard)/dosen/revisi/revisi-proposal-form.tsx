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
import {
  revisiProposalSchema,
  type RevisiProposalFormValues,
} from "@/lib/schemas/revisi";
import { cn } from "@/lib/utils";

interface RevisiProposalFormProps {
  initialData?: RevisiProposalData;
}

export function RevisiProposalForm({
  initialData = DEFAULT_REVISI_DATA,
}: RevisiProposalFormProps) {
  const router = useRouter();
  const [data, setData] = React.useState<RevisiProposalData>(initialData);
  const [proposalId, setProposalId] = React.useState<string>("");
  const [loading, setLoading] = React.useState<boolean>(true);
  const [existingFieldTambahan, setExistingFieldTambahan] = React.useState<Record<string, unknown>>({});

  // Data asli: proposal milik dosen berstatus PERLU_REVISI + catatan reviewer
  // (endpoint khusus pengusul — nama reviewer tidak dibuka/blinding).
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const rList = await fetch("/api/proposal?per=100");
        const bList = await rList.json();
        const props = bList?.data?.proposals ?? [];
        const target = props.find((p: any) => p.status === "PERLU_REVISI");
        if (batal) return;
        if (!target) {
          setLoading(false);
          return;
        }
        setProposalId(String(target.id));
        const ft = (target.fieldTambahan && typeof target.fieldTambahan === "object")
          ? target.fieldTambahan
          : {};
        setExistingFieldTambahan(ft);

        const [rCat, rDet] = await Promise.all([
          fetch(`/api/proposal/${target.id}/catatan-review`),
          fetch(`/api/proposal/${target.id}`),
        ]);
        const [bCat, bDet] = await Promise.all([
          rCat.json().catch(() => null),
          rDet.json().catch(() => null),
        ]);
        const catatan = (bCat?.data?.catatan ?? []) as Array<{
          urutan: number; rekomendasi?: string | null; catatan?: string | null; tanggal?: string;
        }>;
        const riwayatVerif = (bDet?.data?.riwayat ?? []) as Array<{
          tahap?: string; keputusan?: string; catatan?: string | null;
        }>;

        let notes = catatan.map((c) => ({
          id: "r" + c.urutan,
          reviewerTag: `Reviewer ${c.urutan}`,
          aspect: "Telaah substantif",
          statusText: c.rekomendasi ?? "Menunggu",
          statusVariant: "warning" as const,
          comment: c.catatan || "(tanpa catatan tertulis)",
          defaultResponse: "",
          hint: "Sebutkan halaman spesifik pada naskah perbaikan untuk memudahkan verifikasi reviewer.",
        }));

        // Jika revisi berasal dari Admin LPPM atau Kaprodi (belum masuk tahap reviewer),
        // tampilkan catatan verifikasi mereka agar Dosen langsung tahu apa yang harus diperbaiki.
        if (notes.length === 0) {
          const revisiVerif = riwayatVerif.filter((rv) => rv.keputusan === "REVISI");
          notes = revisiVerif.map((rv, idx) => ({
            id: `v-${idx + 1}`,
            reviewerTag: rv.tahap === "ADMIN" ? "Admin LPPM" : "Kaprodi",
            aspect: rv.tahap === "ADMIN" ? "Verifikasi Administratif" : "Verifikasi Keilmuan",
            statusText: "REVISI",
            statusVariant: "warning" as const,
            comment: rv.catatan || "(tanpa catatan tertulis)",
            defaultResponse: "",
            hint: "Jelaskan perbaikan berkas atau tautan Google Drive yang telah diperbarui.",
          }));
        }

        if (batal) return;
        setData({
          id: String(target.id),
          code: String(target.id).slice(0, 8).toUpperCase(),
          title: target.judul ?? "",
          scheme: target.jenis ?? "—",
          deadlineText: "Belum ditentukan — ikuti jadwal LPPM",
          deadlineWarning:
            "Perbaiki naskah sesuai catatan revisi, perbarui tautan Google Drive, lalu kirim ulang untuk masuk kembali ke verifikasi Admin LPPM.",
          reviewerNotes: notes,
          defaultDriveLink: String(ft["Tautan Drive"] ?? ""),
        });
      } catch { /* biarkan empty state */ }
      finally {
        if (!batal) setLoading(false);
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

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RevisiProposalFormValues>({
    resolver: zodResolver(revisiProposalSchema),
    defaultValues: {
      responseR1: data.reviewerNotes[0]?.defaultResponse || "",
      responseR2: data.reviewerNotes[1]?.defaultResponse || "",
      driveRevision: data.defaultDriveLink,
    },
    // Re-sync saat data asli selesai dimuat (RHF v7+ `values`).
    values: {
      responseR1: data.reviewerNotes[0]?.defaultResponse || "",
      responseR2: data.reviewerNotes[1]
        ? (data.reviewerNotes[1]?.defaultResponse || "")
        : "Tidak ada catatan tambahan dari penelaah kedua.",
      driveRevision: data.defaultDriveLink,
    },
  });

  const handleSaveDraft = () => {
    // Simpan draf tidak memerlukan validasi penuh
    setModalState({
      isOpen: true,
      type: "draft",
      title: "Draf Revisi Disimpan",
      message: `Draf lembar tanggapan revisi untuk proposal ${data.code} berhasil disimpan sementara. Anda dapat melanjutkannya sebelum batas ${data.deadlineText}.`,
    });
  };

  const onSubmit = async (nilai: RevisiProposalFormValues) => {
    if (!proposalId) {
      setModalState({
        isOpen: true,
        type: "draft",
        title: "Tidak Ada Proposal Revisi",
        message: "Saat ini tidak ada proposal berstatus Perlu Revisi untuk dikirim ulang.",
      });
      return;
    }
    try {
      // Simpan dulu pembaruan tautan Drive sebelum submit ulang
      if (nilai.driveRevision?.trim()) {
        await fetch(`/api/proposal/${proposalId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            fieldTambahan: {
              ...existingFieldTambahan,
              "Tautan Drive": nilai.driveRevision.trim(),
            },
          }),
        });
      }

      const res = await fetch(`/api/proposal/${proposalId}/submit`, {
        method: "POST",
        credentials: "include",
      });
      const body = await res.json();
      if (body?.status !== "success") {
        setModalState({
          isOpen: true,
          type: "draft",
          title: "Pengiriman Revisi Gagal",
          message: body?.detail ?? `Server menolak permintaan (Status ${res.status}).`,
        });
        return;
      }
      setModalState({
        isOpen: true,
        type: "submit",
        title: "Naskah Revisi Berhasil Dikirim",
        message: `Perbaikan proposal ${data.code} berhasil dikirim ulang ke tahap Verifikasi Admin LPPM dan tercatat di database.`,
      });
    } catch {
      setModalState({
        isOpen: true,
        type: "draft",
        title: "Koneksi Gagal",
        message: "Tidak dapat terhubung ke server LPPM.",
      });
    }
  };

  const closeModal = () => {
    const wasSubmit = modalState.type === "submit";
    setModalState((prev) => ({ ...prev, isOpen: false }));
    if (wasSubmit) {
      router.push(`/dosen/proposal/${proposalId || data.code}`);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[1360px] mx-auto w-full">
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-8 text-center text-sm text-[#52647A]">
          Memeriksa daftar usulan yang memerlukan revisi…
        </div>
      </div>
    );
  }

  if (!proposalId) {
    return (
      <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[1360px] mx-auto w-full">
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-8 sm:p-10 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-[#EAF5EF] text-[#176443] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-[#043975]">
            Tidak Ada Proposal yang Memerlukan Revisi
          </h1>
          <p className="text-xs sm:text-sm text-[#52647A] max-w-md mx-auto">
            Seluruh usulan proposal Anda saat ini tidak berstatus Perlu Revisi. Anda dapat memantau progres usulan melalui Daftar Usulan.
          </p>
          <div className="pt-2">
            <Link
              href="/dosen/proposal"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-xl transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Buka Daftar Usulan</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[1360px] mx-auto w-full">
      {/* Tombol Navigasi Kembali */}
      <div className="flex items-center justify-between">
        <Link
          href={`/dosen/proposal/${data.id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#043975] hover:text-[#0384D6] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Detail Proposal</span>
        </Link>
      </div>

      {/* Stepper Card Progres Usulan Proposal */}
      <ProposalProgressStepper />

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
        {/* PANEL 1: Tanggapan Reviewer 1 (Metodologi) */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA]">
            <h2 className="text-[14px] font-bold text-[#043975] uppercase tracking-wide">
              1. Tanggapan atas Catatan {data.reviewerNotes[0]?.reviewerTag || "Verifikator"} (
              {data.reviewerNotes[0]?.aspect || "Perbaikan Usulan"})
            </h2>
          </div>
          <div className="p-6 flex flex-col gap-5">
            {/* Box Catatan Asli */}
            <div className="border border-[#C9D3DF] rounded-xl p-4 bg-[#F4F6F9] flex flex-col gap-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-[#043975]">
                  Catatan Asli {data.reviewerNotes[0]?.reviewerTag}:
                </span>
                <StatusBadge
                  variant={data.reviewerNotes[0]?.statusVariant}
                >
                  {data.reviewerNotes[0]?.statusText}
                </StatusBadge>
              </div>
              <div className="text-[13px] text-[#172B43] leading-relaxed bg-white p-3.5 rounded-lg border border-[#C9D3DF] italic">
                {data.reviewerNotes[0]?.comment}
              </div>
            </div>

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
                  {data.reviewerNotes[0]?.hint}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* PANEL 2: Tanggapan Reviewer 2 (hanya tampil jika ada catatan ke-2) */}
        {data.reviewerNotes[1] && (
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA]">
            <h2 className="text-[14px] font-bold text-[#043975] uppercase tracking-wide">
              2. Tanggapan atas Catatan Reviewer 2 (
              {data.reviewerNotes[1]?.aspect})
            </h2>
          </div>
          <div className="p-6 flex flex-col gap-5">
            {/* Box Catatan Asli */}
            <div className="border border-[#C9D3DF] rounded-xl p-4 bg-[#F4F6F9] flex flex-col gap-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-[#043975]">
                  Catatan Asli {data.reviewerNotes[1]?.reviewerTag}:
                </span>
                <StatusBadge
                  variant={data.reviewerNotes[1]?.statusVariant}
                >
                  {data.reviewerNotes[1]?.statusText}
                </StatusBadge>
              </div>
              <div className="text-[13px] text-[#172B43] leading-relaxed bg-white p-3.5 rounded-lg border border-[#C9D3DF] italic">
                {data.reviewerNotes[1]?.comment}
              </div>
            </div>

            {/* Input Tanggapan Dosen */}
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
                placeholder="Jelaskan penyesuaian rincian anggaran yang telah dilakukan..."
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
                  {data.reviewerNotes[1]?.hint}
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
              href={`/dosen/proposal/${data.id}`}
              className="w-1/2 sm:w-auto inline-flex items-center justify-center px-5 py-2.5 border border-[#C9D3DF] text-[#52647A] hover:bg-[#F4F6F9] text-xs font-semibold rounded-lg transition-colors"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-1/2 sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Naskah Revisi ke Reviewer & LPPM</span>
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

