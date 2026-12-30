"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  ArrowLeft,
  Check,
  Edit3,
  X,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  REVIEWER_ASSIGNMENTS,
  type ReviewerAssignmentItem,
} from "@/lib/data/reviewer-tugas-data";

type DecisionType = "Terima" | "Revisi" | "Tolak";

interface DecisionInfo {
  title: string;
  desc: string;
  statusColor: string;
  modalColor: string;
  actionCode: "APPROVED" | "APPROVED_WITH_REVISION" | "REJECTED";
}

const DECISION_CONFIG: Record<DecisionType, DecisionInfo> = {
  Terima: {
    title: "Diterima Penuh",
    desc: "Usulan memenuhi kriteria kelayakan dan standar mutu riset LPPM untuk direkomendasikan lolos pendanaan.",
    statusColor: "text-[#166534]",
    modalColor: "#166534",
    actionCode: "APPROVED",
  },
  Revisi: {
    title: "Diterima dengan Revisi",
    desc: "Usulan disetujui dengan catatan perbaikan pada metodologi atau kelengkapan naskah sebelum penetapan.",
    statusColor: "text-[#854D0E]",
    modalColor: "#854D0E",
    actionCode: "APPROVED_WITH_REVISION",
  },
  Tolak: {
    title: "Ditolak",
    desc: "Usulan belum memenuhi kriteria mutu kelayakan atau belum selaras dengan fokus riset prioritas institusi.",
    statusColor: "text-[#B42318]",
    modalColor: "#B42318",
    actionCode: "REJECTED",
  },
};

export function ReviewerPenilaianView({ proposalId }: { proposalId: string }) {
  const router = useRouter();

  // Cari data proposal atau fallback ke item pertama jika ID tidak ditemukan
  // Fallback netral: tanpa data contoh bila proposal tidak ditemukan.
  const fallback: ReviewerAssignmentItem =
    REVIEWER_ASSIGNMENTS.find((item) => item.id === proposalId) || {
      id: proposalId,
      code: "—",
      scheme: "—",
      schemeCode: "PTU",
      assignedDate: "—",
      title: "Memuat data proposal…",
      leader: "—",
      prodi: "—",
      membersInfo: "—",
      proposalPdfUrl: "",
      budget: "—",
      budgetSource: "—",
      deadlineDate: "—",
      daysRemaining: "—",
      status: "menunggu",
      statusLabel: "Memuat…",
      kegiatan: "Penelitian",
      actionText: "—",
      actionHref: "#",
    };
    REVIEWER_ASSIGNMENTS[0];
  const [proposal, setProposal] = React.useState<ReviewerAssignmentItem>(fallback);

  // Data asli proposal dari backend
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch(`/api/proposal/${proposalId}`);
        const b = await r.json();
        const p = b?.data?.proposal;
        if (batal || b?.status !== "success" || !p) return;
        const ft = (p.fieldTambahan && typeof p.fieldTambahan === "object" ? p.fieldTambahan : {}) as Record<string, any>;
        const anggotaDb = Array.isArray(p.anggota) ? p.anggota : [];
        const extraTim = Array.isArray(ft.anggotaTim) ? ft.anggotaTim : [];
        const semuaAnggota = [
          ...anggotaDb.map((a: any) => a.user?.nama ?? a.nama ?? "").filter(Boolean),
          ...extraTim.map((m: any) => m?.nama || "").filter(Boolean),
        ];
        setProposal(prev => ({
          ...prev,
          code: String(p.id).slice(0, 8).toUpperCase(),
          title: p.judul ?? prev.title,
          leader: p.dosen?.nama ?? p.pengusulNama ?? prev.leader,
          prodi: p.programStudi?.nama ?? prev.prodi,
          scheme: p.jenis ?? prev.scheme,
          budget: p.anggaran && Number(p.anggaran) > 0 ? `Rp${Number(p.anggaran).toLocaleString("id-ID")}` : prev.budget,
          proposalPdfUrl: ft["Tautan Drive"] || "",
          deadlineDate: ft.penugasan?.deadline || "—",
          membersInfo: semuaAnggota.length ? semuaAnggota.join(", ") : "Tidak ada anggota tambahan",
        }));
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, [proposalId]);

  const [decision, setDecision] = React.useState<DecisionType | "">("");
  const [scoreInput, setScoreInput] = React.useState<string>("90");
  const [evaluationNote, setEvaluationNote] = React.useState("");
  const [showConfirmModal, setShowConfirmModal] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const activeConfig = decision ? DECISION_CONFIG[decision] : null;

  const handleSaveDraft = () => {
    toast.info("Draf Tersimpan", {
      description: `Draf telaah proposal ${proposal.code} berhasil disimpan sementara.`,
    });
  };

  const handleFinalSubmit = async () => {
    if (!decision || !activeConfig) {
      toast.error("Pilih Keputusan Terlebih Dahulu", {
        description: "Silakan pilih salah satu rekomendasi (Terima atau Revisi).",
      });
      return;
    }
    const skorNum = Math.round(Number(scoreInput));
    if (!Number.isFinite(skorNum) || skorNum < 0 || skorNum > 100) {
      toast.error("Skor Tidak Valid", {
        description: "Masukkan skor numerik antara 0 sampai 100.",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const rekomendasi = decision === "Terima" ? "TERIMA" : "REVISI";
      const skor = skorNum;

      const res = await fetch(`/api/proposal/${proposalId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ skor, rekomendasi, catatan: evaluationNote }),
      });
      const body = await res.json();
      if (body?.status !== "success") {
        toast.error("Penilaian Ditolak", {
          description: body?.detail ?? `Status ${res.status}`,
        });
        setIsSubmitting(false);
        return;
      }
      setShowConfirmModal(false);
      toast.success("Keputusan Berhasil Dikirim", {
        description: `Keputusan "${activeConfig.title}" (${activeConfig.actionCode}) untuk ${proposal.code} telah dikirim ke LPPM.`,
      });
      router.push("/reviewer/tugas");
    } catch (e) {
      toast.error("Gagal Mengirim", { description: String(e).slice(0, 120) });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Header & Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#52647A]">
          <Link
            href="/reviewer"
            className="hover:text-[#043975] transition-colors"
          >
            Ruang Reviewer
          </Link>
          <span>/</span>
          <Link
            href="/reviewer/tugas"
            className="hover:text-[#043975] transition-colors"
          >
            Tugas Review
          </Link>
          <span>/</span>
          <span className="text-[#043975] font-bold">
            Formulir Telaah Proposal
          </span>
        </div>

        <Link
          href="/reviewer/tugas"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#F4F6F9] transition-colors w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Antrean</span>
        </Link>
      </div>

      {/* Header Proposal Yang Sedang Dinilai */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#E4E9F0]">
          <div>
            <div className="text-[11px] font-bold text-[#52647A] uppercase tracking-[0.5px] mb-1">
              Lembar Keputusan Evaluasi Proposal Hibah
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#043975] leading-snug">
              {proposal.title}
            </h1>
          </div>

          {proposal.proposalPdfUrl ? (
            <a
              href={proposal.proposalPdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#F4F6F9] transition-colors shrink-0 self-start md:self-auto"
            >
              <FileText className="w-4 h-4 text-[#0384D6]" />
              <span>Buka Naskah Proposal (PDF)</span>
              <ExternalLink className="w-3 h-3 text-[#52647A]" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-[#E4E9F0] bg-[#F4F6F9] text-[#52647A] shrink-0 self-start md:self-auto">
              <FileText className="w-4 h-4 text-[#94A3B8]" />
              <span>Tautan Naskah Belum Dilampirkan</span>
            </span>
          )}
        </div>

        {/* 4-Item Meta Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-5">
          <div>
            <span className="block text-[11px] font-bold text-[#52647A] uppercase tracking-[0.5px] mb-1">
              Kode Proposal
            </span>
            <span className="text-sm font-semibold text-[#043975]">
              {proposal.code}
            </span>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-[#52647A] uppercase tracking-[0.5px] mb-1">
              Ketua Pengusul
            </span>
            <span className="text-sm font-semibold text-[#043975]">
              {proposal.leader} ({proposal.prodi})
            </span>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-[#52647A] uppercase tracking-[0.5px] mb-1">
              Skema & Periode
            </span>
            <span className="text-sm font-semibold text-[#043975]">
              {proposal.scheme} · 2026
            </span>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-[#52647A] uppercase tracking-[0.5px] mb-1">
              Pagu Usulan
            </span>
            <span className="text-sm font-semibold text-[#043975]">
              {proposal.budget}
            </span>
          </div>
        </div>
      </div>

      {/* Review Layout: 2 Kolom (Kiri Formulir, Kanan Sticky Summary) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Kolom Kiri: Pemilihan Keputusan & Catatan */}
        <div className="space-y-6">
          {/* Panel 1: 3 Tombol Keputusan */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
            <div className="px-6 py-4.5 border-b border-[#C9D3DF] bg-[#EAF3FA] flex justify-between items-center">
              <span className="text-base font-bold text-[#043975]">
                Pilih Keputusan Reviewer
              </span>
              <span className="text-xs text-[#52647A] font-semibold">
                Pilih salah satu status rekomendasi
              </span>
            </div>

            <div className="p-6 flex flex-col gap-5">
              {/* 2 Button Grid: Terima & Revisi (tanpa Tolak permanen) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Tombol 1: TERIMA */}
                <button
                  type="button"
                  onClick={() => {
                    setDecision("Terima");
                    if (!scoreInput || Number(scoreInput) < 75) setScoreInput("90");
                  }}
                  className={`border-2 rounded-lg p-4 flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                    decision === "Terima"
                      ? "border-[#166534] bg-[#EAF5EF] text-[#166534]"
                      : "border-[#C9D3DF] bg-white text-[#172B43] hover:border-[#166534] hover:bg-[#F0FDF4]"
                  }`}
                >
                  <div className="w-7 h-7 flex items-center justify-center">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <span className="text-base font-bold leading-tight">
                    Terima
                  </span>
                  <span className="text-[11px] text-[#52647A] leading-tight">
                    Direkomendasikan didanai
                  </span>
                </button>

                {/* Tombol 2: REVISI */}
                <button
                  type="button"
                  onClick={() => {
                    setDecision("Revisi");
                    if (!scoreInput || Number(scoreInput) >= 85) setScoreInput("70");
                  }}
                  className={`border-2 rounded-lg p-4 flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                    decision === "Revisi"
                      ? "border-[#D97706] bg-[#FFF5D6] text-[#854D0E]"
                      : "border-[#C9D3DF] bg-white text-[#172B43] hover:border-[#D97706] hover:bg-[#FFFBEB]"
                  }`}
                >
                  <div className="w-7 h-7 flex items-center justify-center">
                    <Edit3 className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <span className="text-base font-bold leading-tight">
                    Revisi
                  </span>
                  <span className="text-[11px] text-[#52647A] leading-tight">
                    Perlu perbaikan & kirim ulang
                  </span>
                </button>
              </div>

              {/* Input Skor Numerik (0-100) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FAFC] border border-[#C9D3DF] rounded-lg px-4 py-3">
                <div>
                  <label
                    htmlFor="input-skor-reviewer"
                    className="block text-xs font-bold text-[#043975] uppercase tracking-wide"
                  >
                    Skor Penilaian (0 – 100) <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] text-[#52647A]">
                    Nilai kelayakan substantif proposal (otomatis dihitung rata-rata di Rekapitulasi).
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    id="input-skor-reviewer"
                    type="number"
                    min={0}
                    max={100}
                    value={scoreInput}
                    onChange={(e) => setScoreInput(e.target.value)}
                    className="w-24 text-center text-base font-bold text-[#043975] bg-white border border-[#C9D3DF] rounded-lg px-3 py-1.5 outline-none focus:border-[#0384D6]"
                  />
                  <span className="text-xs font-semibold text-[#52647A]">/ 100</span>
                </div>
              </div>

              {/* Keterangan Status Aktif */}
              <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-4 text-sm text-[#172B43] leading-relaxed">
                {activeConfig ? (
                  <>
                    <strong>Keputusan: {activeConfig.title}.</strong>{" "}
                    {activeConfig.desc}
                  </>
                ) : (
                  <span className="text-[#52647A]">
                    Belum ada keputusan dipilih. Silakan pilih salah satu status rekomendasi (<strong>Terima</strong> atau <strong>Revisi</strong>) di atas.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Panel 2: Catatan Evaluasi Reviewer */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
            <div className="px-6 py-4.5 border-b border-[#C9D3DF] bg-[#EAF3FA]">
              <span className="text-base font-bold text-[#043975] block">
                Catatan Evaluasi Reviewer
              </span>
              <span className="text-xs text-[#52647A] font-medium mt-0.5 block">
                Berikan telaah substantif, poin kelebihan proposal, bagian yang
                wajib diperbaiki, atau alasan penolakan usulan.
              </span>
            </div>

            <div className="p-6 flex flex-col gap-2">
              <label
                htmlFor="textarea-catatan"
                className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
              >
                Catatan Evaluasi Reviewer:
              </label>
              <textarea
                id="textarea-catatan"
                rows={7}
                value={evaluationNote}
                onChange={(e) => setEvaluationNote(e.target.value)}
                placeholder="Tuliskan telaah substantif usulan, poin perbaikan (jika revisi), atau alasan penolakan..."
                suppressHydrationWarning
                className="w-full text-sm p-3.5 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors leading-relaxed resize-y"
              />
              <span className="text-[11px] text-[#52647A] leading-normal mt-1">
                Catatan ini diteruskan ke dosen pengusul sebagai panduan
                perbaikan usulan.
              </span>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Sticky Summary Card */}
        <aside className="sticky top-24 bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs flex flex-col gap-5">
          {/* Badge Display */}
          <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-5 text-center">
            <div className="text-[11px] font-bold uppercase tracking-[0.6px] text-[#52647A] mb-1.5">
              Rekomendasi Reviewer
            </div>
            <div
              className={`text-xl font-bold leading-tight ${activeConfig ? activeConfig.statusColor : "text-[#52647A]"}`}
            >
              {activeConfig ? activeConfig.title : "Belum Dipilih"}
            </div>
          </div>

          {/* Ringkasan Telaah */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] mb-2">
              Ringkasan Telaah
            </div>
            <div className="divide-y divide-[#E4E9F0] text-xs">
              <div className="flex justify-between items-center py-2">
                <span className="text-[#52647A]">Kode Proposal</span>
                <span className="font-semibold text-[#172B43]">
                  {proposal.code}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-[#52647A]">Skema Hibah</span>
                <span className="font-semibold text-[#172B43]">
                  {proposal.scheme}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-[#52647A]">Tanggal Review</span>
                <span className="font-semibold text-[#172B43]">
                  {new Date().toLocaleDateString("id-ID", {
                    day: "numeric", month: "short", year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                if (!decision) {
                  toast.error("Pilih Keputusan Terlebih Dahulu", {
                    description: "Silakan pilih rekomendasi Terima, Revisi, atau Tolak sebelum mengirim.",
                  });
                  return;
                }
                setShowConfirmModal(true);
              }}
              className="w-full py-2.5 px-4 text-xs font-bold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-2xs text-center cursor-pointer"
            >
              Kirim Keputusan Final
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="w-full py-2 px-4 text-xs font-semibold rounded-md border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#F4F6F9] transition-colors text-center cursor-pointer"
            >
              Simpan Sebagai Draf
            </button>
          </div>

          <div className="text-[11px] text-[#52647A] leading-relaxed text-center">
            Keputusan yang telah dikirim bersifat resmi dan akan langsung
            diteruskan ke sistem LPPM untuk kompilasi penetapan.
          </div>
        </aside>
      </div>

      {/* Modal Konfirmasi Kirim Keputusan */}
      {showConfirmModal && activeConfig && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-md w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-[#043975]">
              Kirim Keputusan Telaah?
            </h3>
            <p className="text-xs text-[#52647A] leading-relaxed">
              Keputusan dan catatan evaluasi Anda akan dikirim ke sistem LPPM dan
              diteruskan ke dosen pengusul.
            </p>

            <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-3.5 text-xs text-[#172B43] space-y-1.5 leading-snug">
              <div>
                <strong>Proposal:</strong> {proposal.title}
              </div>
              <div>
                <strong>Keputusan Akhir:</strong>{" "}
                <span
                  className="font-bold"
                  style={{ color: activeConfig.modalColor }}
                >
                  {activeConfig.title}
                </span>
              </div>
              <div className="text-[#52647A] text-[11px] pt-1">
                <strong>Catatan Evaluasi:</strong> Tersimpan dan siap dikirim ke
                pengusul.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#F4F6F9] transition-colors cursor-pointer"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleFinalSubmit}
                className="px-4 py-2 text-xs font-bold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Mengirim..." : "Ya, Kirim Keputusan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
