"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  FileText,
  AlertTriangle,
  X,
  XCircle,
  HelpCircle,
} from "lucide-react";
import {
  KaprodiVerifikasiDetail,
} from "@/lib/data/kaprodi-verifikasi-data";

interface VerifikasiProposalViewProps {
  initialData?: KaprodiVerifikasiDetail;
}

export function VerifikasiProposalView({
  initialData,
  proposalId,
}: {
  initialData?: KaprodiVerifikasiDetail;
  proposalId?: string;
}) {
  const router = useRouter();
  // Default netral: tanpa data sampai fetch sukses (bukan contoh palsu).
  const [proposal, setProposal] = useState<KaprodiVerifikasiDetail>(
    initialData ?? {
      id: "", code: "—", scheme: "—", budget: "—",
      title: "Memuat data proposal…", author: "—", nidn: "—",
      prodi: "—", members: "—", entryDate: "—", deadlineDate: "—",
      driveLink: "", adminVerificationDate: "—",
      abstract: "—", roadmapChecks: [],
    }
  );

  // Data asli proposal dari backend (UUID dari URL)
  useEffect(() => {
    let batal = false;
    if (!proposalId) return;
    (async () => {
      try {
        const r = await fetch(`/api/proposal/${proposalId}`);
        const b = await r.json();
        const p = b?.data?.proposal;
        if (batal || b?.status !== "success" || !p) return;
        const anggotaDb = Array.isArray(p.anggota) ? p.anggota : [];
        const ft = p.fieldTambahan || {};
        const extraTim = Array.isArray(ft.anggotaTim) ? ft.anggotaTim : [];
        const mhsTim = Array.isArray(ft.anggotaMahasiswa) ? ft.anggotaMahasiswa : [];

        const seenDosen = new Set<string>();
        const dosenAnggota: string[] = [];
        for (const a of anggotaDb) {
          const nama = String(a.user?.nama ?? a.dosen?.nama ?? a.nama ?? "").trim();
          const nidn = String(a.user?.nidn ?? a.dosen?.nidn ?? a.nidn ?? "").trim();
          if (!nama) continue;
          const key = nidn || nama.toLowerCase();
          if (seenDosen.has(key)) continue;
          seenDosen.add(key);
          dosenAnggota.push(nidn ? `${nama} (${nidn})` : nama);
        }
        for (const m of extraTim) {
          const nama = String(m?.nama ?? "").trim();
          const nidn = String(m?.nidn ?? "").trim();
          if (!nama) continue;
          const key = nidn || nama.toLowerCase();
          if (seenDosen.has(key)) continue;
          seenDosen.add(key);
          dosenAnggota.push(nidn ? `${nama} (${nidn})` : nama);
        }

        const mhsAnggota = mhsTim
          .map((m: any) => {
            const nama = String(m?.nama ?? "").trim();
            const nim = String(m?.nim ?? "").trim();
            if (!nama) return "";
            return nim ? `${nama} (${nim})` : nama;
          })
          .filter(Boolean);

        const semuaAnggota = [...dosenAnggota, ...mhsAnggota];

        const lolosAdmin = [
          "MENUNGGU_VERIFIKASI_KAPRODI",
          "MENUNGGU_REVIEW",
          "PERLU_KEPUTUSAN",
          "MENUNGGU_SK_ST",
          "LOLOS",
          "SELESAI",
          "DITOLAK",
        ].includes(p.status);
        const statusAdminText = lolosAdmin
          ? "Lolos verifikasi administratif Admin LPPM"
          : p.status === "MENUNGGU_VERIFIKASI_ADMIN"
            ? "Menunggu verifikasi administratif Admin LPPM"
            : "Belum masuk tahap verifikasi Admin LPPM";

        // Checklist roadmap DINAMIS dari kondisi proposal ini (bukan teks mati).
        const roadmapChecks = [
          {
            domain: "Abstrak & Ruang Lingkup",
            description: p.abstrak
              ? `Terisi (${String(p.abstrak).length} karakter)`
              : "Belum diisi pengusul",
            passed: Boolean(p.abstrak && String(p.abstrak).trim()),
          },
          {
            domain: "Pagu Anggaran",
            description: p.anggaran
              ? `Rp${Number(p.anggaran).toLocaleString("id-ID")} tercatat`
              : "Belum ada anggaran",
            passed: Boolean(p.anggaran && Number(p.anggaran) > 0),
          },
          {
            domain: "Keanggotaan Tim",
            description: semuaAnggota.length
              ? `${semuaAnggota.length} anggota terdaftar`
              : "Belum ada anggota",
            passed: semuaAnggota.length > 0,
          },
          {
            domain: "Dokumen Naskah (Drive)",
            description: ft["Tautan Drive"] || ft.driveLink
              ? "Tautan naskah tersedia"
              : "Tautan belum dilampirkan",
            passed: Boolean(ft["Tautan Drive"] || ft.driveLink),
          },
          {
            domain: "Verifikasi Admin LPPM",
            description: statusAdminText,
            passed: lolosAdmin,
          },
        ];

        setRawStatus(p.status ?? "");
        setProposal(prev => ({
          ...prev,
          id: p.id,
          code: String(p.id).slice(0, 8).toUpperCase(),
          scheme: p.jenis ?? prev.scheme,
          title: p.judul ?? prev.title,
          author: p.dosen?.nama ?? p.pengusulNama ?? prev.author,
          nidn: p.dosen?.nidn ?? prev.nidn,
          prodi: p.programStudi?.nama ?? prev.prodi,
          budget: p.anggaran ? `Rp${Number(p.anggaran).toLocaleString("id-ID")}` : prev.budget,
          abstract: p.abstrak ?? prev.abstract,
          members: semuaAnggota.length ? semuaAnggota.join(", ") : "Tidak ada anggota tambahan",
          entryDate: p.createdAt
            ? new Date(p.createdAt).toLocaleDateString("id-ID",
                { day: "numeric", month: "long", year: "numeric" })
            : prev.entryDate,
          adminVerificationDate: statusAdminText,
          driveLink: ft["Tautan Drive"] || ft.driveLink || "",
          roadmapChecks,
        }));
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, [proposalId]);

  const [rawStatus, setRawStatus] = useState<string>("");

  // Modal states
  const [activeModal, setActiveModal] = useState<
    "none" | "approve" | "revise" | "reject"
  >("none");

  useEffect(() => {
    if (activeModal === "none") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModal("none");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal]);

  // Form states
  const [approveNote, setApproveNote] = useState("");
  const [reviseNote, setReviseNote] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  // Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const kirimKeputusan = async (
    keputusan: "SETUJUI" | "REVISI" | "TOLAK",
    catatan: string
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/proposal/${proposalId}/verifikasi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ keputusan, catatan }),
      });
      const body = await res.json();
      if (body?.status !== "success") {
        showToast(body?.detail ?? `Verifikasi ditolak (status ${res.status})`);
        return false;
      }
      return true;
    } catch (e) {
      showToast(`Gagal mengirim: ${String(e).slice(0, 100)}`);
      return false;
    }
  };

  const handleConfirmApprove = async () => {
    if (!(await kirimKeputusan("SETUJUI", approveNote))) return;
    setActiveModal("none");
    showToast(
      `Usulan ${proposal.code} disetujui dan diteruskan ke Admin LPPM untuk penugasan reviewer.`
    );
    setTimeout(() => {
      router.push("/kaprodi/antrean");
    }, 1400);
  };

  const handleConfirmRevise = async () => {
    if (!reviseNote.trim()) {
      showToast(
        "Catatan perbaikan keilmuan wajib diisi sebelum mengirim revisi."
      );
      return;
    }
    if (!(await kirimKeputusan("REVISI", reviseNote))) return;
    setActiveModal("none");
    showToast(
      "Catatan revisi terkirim. Usulan kembali ke dosen pengusul untuk diperbaiki."
    );
    setTimeout(() => {
      router.push("/kaprodi/antrean");
    }, 1400);
  };

  const handleConfirmReject = async () => {
    if (!rejectReason.trim()) {
      showToast("Alasan penolakan wajib diisi sebelum usulan ditolak.");
      return;
    }
    if (!(await kirimKeputusan("TOLAK", rejectReason))) return;
    setActiveModal("none");
    showToast(
      `Usulan ${proposal.code} ditolak. Keputusan terekam pada riwayat verifikasi.`
    );
    setTimeout(() => {
      router.push("/kaprodi/antrean");
    }, 1400);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#52647A] mb-1">
            <Link
              href="/kaprodi"
              className="hover:text-[#043975] transition-colors"
            >
              Ruang Kaprodi
            </Link>
            <span>/</span>
            <Link
              href="/kaprodi/antrean"
              className="hover:text-[#043975] transition-colors"
            >
              Antrean Verifikasi
            </Link>
            <span>/</span>
            <span className="text-[#043975]">Lembar Keputusan</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#043975]">
            Lembar Keputusan Verifikasi Keilmuan
          </h1>
        </div>

        <Link
          href="/kaprodi/antrean"
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-[#043975] text-[#043975] bg-white hover:bg-[#EAF3FA] transition-colors w-fit shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Antrean</span>
        </Link>
      </div>

      {/* 1. Panel Identitas Usulan */}
      <section className="bg-white border border-[#C9D3DF] rounded-xl shadow-xs overflow-hidden">
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#0384D6] uppercase tracking-wide">
              {proposal.code} · {proposal.scheme}
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[#043975] leading-snug">
              {proposal.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#52647A]">
              Diajukan oleh{" "}
              <strong className="text-[#172B43]">{proposal.author}</strong> ·{" "}
              {proposal.prodi} · Masuk {proposal.entryDate} · Batas keputusan{" "}
              {proposal.deadlineDate}
            </p>
          </div>

          <div className="border-t border-[#E4E9F0] pt-4 grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-8 text-sm">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <span className="w-44 shrink-0 text-xs font-medium text-[#52647A]">
                Skema Pendanaan
              </span>
              <span className="font-semibold text-[#172B43]">
                {proposal.scheme} · Pagu {proposal.budget}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <span className="w-44 shrink-0 text-xs font-medium text-[#52647A]">
                Ketua Pengusul
              </span>
              <span className="font-semibold text-[#172B43]">
                {proposal.author} (NIDN {proposal.nidn})
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <span className="w-44 shrink-0 text-xs font-medium text-[#52647A]">
                Anggota Tim
              </span>
              <span className="font-semibold text-[#172B43]">
                {proposal.members}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <span className="w-44 shrink-0 text-xs font-medium text-[#52647A]">
                Dokumen Proposal
              </span>
              {proposal.driveLink ? (
                <a
                  href={proposal.driveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0384D6] hover:underline"
                >
                  <span>Buka Berkas Google Drive</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="text-xs text-[#52647A] italic">Tautan belum dilampirkan</span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 md:col-span-2">
              <span className="w-44 shrink-0 text-xs font-medium text-[#52647A]">
                Status Administrasi
              </span>
              <span className="font-semibold text-[#043975] flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#0384D6]" />
                {proposal.adminVerificationDate}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Panel Ringkasan Usulan */}
      <section className="bg-white border border-[#C9D3DF] rounded-xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#C9D3DF] bg-white">
          <h2 className="text-sm font-bold text-[#043975] uppercase tracking-wide">
            Ringkasan Usulan
          </h2>
        </div>
        <div className="p-6">
          <p className="text-sm text-[#172B43] leading-relaxed text-justify">
            {proposal.abstract}
          </p>
        </div>
      </section>

      {/* 3. Panel Kesesuaian Roadmap Riset Prodi */}
      <section className="bg-white border border-[#C9D3DF] rounded-xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#C9D3DF] bg-white flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#043975] uppercase tracking-wide">
            Kesesuaian Roadmap Penelitian Prodi
          </h2>
          <span className="text-xs text-[#52647A] font-medium">
            Acuan keputusan keilmuan
          </span>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            {proposal.roadmapChecks.map((check, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm">
                {check.passed !== false ? (
                  <div className="w-5 h-5 rounded-full bg-[#EAF5EF] border border-[#9AD4BA] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-[#176443]" />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[#FFF5D6] border border-[#F5D075] flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-3 h-3 text-[#854D0E]" />
                  </div>
                )}
                <div className="text-[#172B43] leading-relaxed">
                  <strong className="font-bold text-[#043975]">
                    {check.domain}
                  </strong>
                  : {check.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Panel Bar Keputusan Verifikasi */}
      <section className="bg-white border border-[#C9D3DF] rounded-xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#C9D3DF] bg-white flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#043975] uppercase tracking-wide">
            Keputusan Verifikasi Keilmuan
          </h2>
          <span className="text-xs text-[#52647A] font-medium">
            Keputusan Anda terekam pada riwayat verifikasi
          </span>
        </div>
        <div className="p-6 space-y-5">
          {rawStatus === "MENUNGGU_VERIFIKASI_KAPRODI" ? (
            <>
              <p className="text-sm text-[#52647A] leading-relaxed">
                Pilih satu tindakan. Setujui untuk meneruskan usulan ke Admin LPPM
                sebagai kandidat penugasan reviewer, atau minta revisi bila substansi
                keilmuan perlu diperbaiki oleh dosen pengusul.
              </p>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E4E9F0]">
                <button
                  type="button"
                  onClick={() => setActiveModal("revise")}
                  className="px-4 py-2 text-xs font-semibold rounded-md border border-[#043975] text-[#043975] bg-white hover:bg-[#EAF3FA] transition-colors cursor-pointer"
                >
                  Minta Revisi
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal("approve")}
                  className="px-5 py-2 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-xs cursor-pointer"
                >
                  Setujui Proposal
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-[#C9D3DF] bg-[#F8FAFC] p-4 text-sm text-[#52647A]">
              {rawStatus
                ? `Proposal ini sedang berada pada tahap "${rawStatus.replaceAll("_", " ")}" dan tidak lagi berada di antrean verifikasi Kaprodi.`
                : "Memuat status verifikasi proposal…"}
            </div>
          )}
        </div>
      </section>

      {/* Modal 1: Setujui */}
      {activeModal === "approve" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#043975]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="approve-modal-title"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-lg w-full max-w-lg p-6 space-y-4 animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-[#E4E9F0]">
              <h3 id="approve-modal-title" className="text-base font-bold text-[#043975]">
                Setujui Proposal
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setActiveModal("none")}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#52647A] leading-relaxed">
              Usulan <strong className="text-[#172B43]">{proposal.code}</strong>{" "}
              akan diteruskan ke Admin LPPM untuk penugasan Reviewer 1 dan
              Reviewer 2. Lanjutkan?
            </p>

            <div className="space-y-1.5">
              <label
                htmlFor="approve-note"
                className="block text-xs font-bold text-[#043975] uppercase tracking-wide"
              >
                Catatan Akademik (Opsional)
              </label>
              <textarea
                id="approve-note"
                rows={3}
                value={approveNote}
                onChange={(e) => setApproveNote(e.target.value)}
                placeholder="Misalnya: konsistensi luaran dengan target SINTA, saran penyempurnaan metodologi..."
                className="w-full text-sm p-3 border border-[#C9D3DF] rounded-md focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6] outline-none text-[#172B43] resize-none"
              />
              <span className="block text-xs text-[#52647A]">
                Catatan akan tampil pada riwayat verifikasi usulan.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E9F0]">
              <button
                type="button"
                onClick={() => setActiveModal("none")}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#C9D3DF] text-[#172B43] hover:bg-[#F4F6F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmApprove}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-xs"
              >
                Ya, Setujui Usulan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Minta Revisi */}
      {activeModal === "revise" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#043975]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="revise-modal-title"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-lg w-full max-w-lg p-6 space-y-4 animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-[#E4E9F0]">
              <h3 id="revise-modal-title" className="text-base font-bold text-[#043975]">
                Minta Revisi Proposal
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setActiveModal("none")}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#52647A] leading-relaxed">
              Usulan akan dikembalikan ke{" "}
              <strong className="text-[#172B43]">{proposal.author}</strong>{" "}
              beserta catatan perbaikan keilmuan Anda.
            </p>

            <div className="space-y-1.5">
              <label
                htmlFor="revise-note"
                className="block text-xs font-bold text-[#043975] uppercase tracking-wide"
              >
                Catatan Perbaikan Keilmuan <span className="text-[#B42318]">*</span>
              </label>
              <textarea
                id="revise-note"
                rows={4}
                value={reviseNote}
                onChange={(e) => setReviseNote(e.target.value)}
                placeholder="Uraikan bagian substansi yang perlu diperbaiki, misalnya metodologi, kajian literatur, atau kesesuaian roadmap..."
                className="w-full text-sm p-3 border border-[#C9D3DF] rounded-md focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6] outline-none text-[#172B43] resize-none"
              />
              <span className="block text-xs text-[#52647A]">
                Wajib diisi agar dosen memahami arah perbaikan.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E9F0]">
              <button
                type="button"
                onClick={() => setActiveModal("none")}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#C9D3DF] text-[#172B43] hover:bg-[#F4F6F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmRevise}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-xs"
              >
                Kirim Catatan Revisi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Tolak */}
      {activeModal === "reject" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#043975]/45 backdrop-blur-xs">
          <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-lg w-full max-w-lg p-6 space-y-4 animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-[#E4E9F0]">
              <h3 className="text-base font-bold text-[#B42318] flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#B42318]" />
                Tolak Proposal
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal("none")}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#52647A] leading-relaxed">
              Usulan <strong className="text-[#172B43]">{proposal.code}</strong>{" "}
              dinyatakan tidak memenuhi standar keilmuan prodi. Tindakan ini
              bersifat final.
            </p>

            <div className="space-y-1.5">
              <label
                htmlFor="reject-reason"
                className="block text-xs font-bold text-[#043975] uppercase tracking-wide"
              >
                Alasan Penolakan <span className="text-[#B42318]">*</span>
              </label>
              <textarea
                id="reject-reason"
                rows={4}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Jelaskan dasar penolakan, misalnya tidak sesuai roadmap riset prodi..."
                className="w-full text-sm p-3 border border-[#C9D3DF] rounded-md focus:border-[#B42318] focus:ring-1 focus:ring-[#B42318] outline-none text-[#172B43] resize-none"
              />
              <span className="block text-xs text-[#52647A]">
                Alasan akan terekam pada riwayat verifikasi usulan.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E9F0]">
              <button
                type="button"
                onClick={() => setActiveModal("none")}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#C9D3DF] text-[#172B43] hover:bg-[#F4F6F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#B42318] text-white hover:bg-[#921B12] transition-colors shadow-xs"
              >
                Tolak Usulan Ini
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-[#043975] text-white text-xs sm:text-sm font-semibold px-5 py-3.5 rounded-lg shadow-xl border border-[#0384D6]/30 animate-in slide-in-from-bottom-3 duration-200">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

