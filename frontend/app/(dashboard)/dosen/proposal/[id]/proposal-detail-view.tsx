"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  Edit3,
  ArrowLeft,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ProposalProgressStepper } from "@/components/shared/ProposalProgressStepper";
import {
  DEFAULT_PROPOSAL_DETAIL,
  type ProposalDetail,
} from "@/lib/data/dosen-detail-proposal-data";
import { cn } from "@/lib/utils";

interface ProposalDetailViewProps {
  id: string;
}

function formatTanggal(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "long", year: "numeric" });
  } catch { return "—"; }
}

const VARIAN: Record<string, ProposalDetail["statusVariant"]> = {
  DRAFT: "warning",
  PERLU_REVISI: "warning",
  MENUNGGU_VERIFIKASI_KAPRODI: "info",
  MENUNGGU_KAPRODI: "info",
  MENUNGGU_VERIFIKASI_ADMIN: "info",
  DITERIMA_KAPRODI: "success",
  MENUNGGU_REVIEW: "info",
  PERLU_KEPUTUSAN: "info",
  MENUNGGU_SK_ST: "success",
  LOLOS: "success",
  DITOLAK: "danger",
  SELESAI: "success",
};

const TEKS: Record<string, string> = {
  DRAFT: "Masih Draf",
  PERLU_REVISI: "Perlu Revisi",
  MENUNGGU_VERIFIKASI_KAPRODI: "Menunggu Verifikasi Kaprodi",
  MENUNGGU_KAPRODI: "Menunggu Verifikasi Kaprodi",
  MENUNGGU_VERIFIKASI_ADMIN: "Menunggu Verifikasi Admin",
  DITERIMA_KAPRODI: "Diterima Kaprodi",
  MENUNGGU_REVIEW: "Sedang Ditinjau Reviewer",
  PERLU_KEPUTUSAN: "Menunggu Keputusan LPPM",
  MENUNGGU_SK_ST: "Menunggu SK / Surat Tugas",
  LOLOS: "Lolos / Didanai",
  DITOLAK: "Ditolak",
  SELESAI: "Selesai",
};

const POS_TAHAP: Record<string, number> = {
  DRAFT: 0,
  MENUNGGU_VERIFIKASI_KAPRODI: 1,
  MENUNGGU_KAPRODI: 1,
  MENUNGGU_VERIFIKASI_ADMIN: 2,
  DITERIMA_KAPRODI: 2,
  PERLU_REVISI: 2,
  MENUNGGU_REVIEW: 3,
  PERLU_KEPUTUSAN: 4,
  DITOLAK: 4,
  MENUNGGU_SK_ST: 5,
  LOLOS: 6,
  SELESAI: 6,
};

const TAHAP = ["Pengajuan Usulan", "Verifikasi Kaprodi", "Verifikasi Admin",
  "Peninjauan Reviewer", "Keputusan LPPM", "Penerbitan SK/ST"];

export function ProposalDetailView({ id }: ProposalDetailViewProps) {
  const [proposal, setProposal] = React.useState<ProposalDetail>(() => ({
    ...DEFAULT_PROPOSAL_DETAIL,
    code: decodeURIComponent(id) || "—",
    statusText: "Memuat...",
    statusVariant: "info",
    deadlineText: "—",
    title: "Memuat rincian usulan...",
    scheme: "—",
    submitDate: "—",
    budget: "—",
    driveLink: "",
    canRevise: false,
    stepperSteps: TAHAP.map((nama, i) => ({
      order: `Tahap ${i + 1}`,
      name: nama,
      meta: "Menunggu",
      state: "pending" as const,
    })),
    reviewerNotes: [],
    auditTrail: [],
    metadata: {
      ketua: "—",
      anggotaDosen: "—",
      mahasiswa: "—",
      prodi: "—",
      bidangFokus: "—",
      durasi: "—",
      pagu: "—",
      targetLuaran: "—",
    },
  }));

  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const kode = decodeURIComponent(id);
        const [r1, r2, r3, r4] = await Promise.all([
          fetch(`/api/proposal/${kode}`),
          fetch(`/api/proposal/${kode}/anggota`),
          fetch(`/api/proposal/${kode}/riwayat`),
          fetch(`/api/proposal/${kode}/catatan-review`),
        ]);
        const [b1, b2, b3, b4] = await Promise.all([
          r1.json(),
          r2.json(),
          r3.json(),
          r4.json().catch(() => null),
        ]);
        const p = b1?.data?.proposal;
        if (batal || !p) return;

        const catatanRaw = Array.isArray(b4?.data?.catatan) ? b4.data.catatan : [];
        const VARIAN_REKOM: Record<string, "success" | "warning" | "danger" | "info"> = {
          TERIMA: "success",
          REVISI: "warning",
          TOLAK: "danger",
        };
        const reviewerNotes = catatanRaw.map((c: {
          urutan?: number; skor?: number | null; rekomendasi?: string | null;
          catatan?: string | null; tanggal?: string | null;
        }) => {
          const rekom = String(c.rekomendasi ?? "MENUNGGU").toUpperCase();
          return {
            id: `rev-${c.urutan ?? Math.random()}`,
            reviewerTag: `Reviewer ${c.urutan ?? "—"}`,
            statusText: c.skor != null ? `${rekom} · Skor ${c.skor}` : rekom,
            statusVariant: VARIAN_REKOM[rekom] ?? "info",
            title: c.tanggal ? `Evaluasi ${formatTanggal(c.tanggal)}` : "Catatan Evaluasi",
            comment: c.catatan?.trim() || "(Tidak ada catatan tertulis)",
          };
        });

        const riwayat = Array.isArray(b3?.data?.riwayat) ? b3.data.riwayat : [];
        const pos = POS_TAHAP[p.status] ?? 0;
        const skStTerbit = Boolean(p.nomorSt || p.nomorSk) ||
          riwayat.some((r: { aksi?: string }) => r.aksi === "generate_sk" || r.aksi === "generate_st");
        const labelStatus = TEKS[p.status] ?? String(p.status ?? "—").replaceAll("_", " ");
        const langkah = TAHAP.map((nama, i) => {
          if (pos === 6 && p.status === "LOLOS" && !skStTerbit && i === 5) {
            return {
              order: `Tahap ${i + 1}`,
              name: nama,
              meta: "Menunggu SK/ST",
              state: "current" as const,
            };
          }
          if (i < pos) {
            return { order: `Tahap ${i + 1}`, name: nama, meta: "Selesai", state: "completed" as const };
          }
          if (i === pos) {
            return {
              order: `Tahap ${i + 1}`,
              name: nama,
              meta: labelStatus,
              state: "current" as const,
              highlight: p.status === "PERLU_REVISI" || p.status === "DITOLAK",
            };
          }
          return { order: `Tahap ${i + 1}`, name: nama, meta: "Menunggu", state: "pending" as const };
        });

        const anggota = Array.isArray(b2?.data?.anggota) ? b2.data.anggota : [];
        const ketua = p.dosen?.nama ?? "—";
        const dosen = anggota
          .filter((a: { userId?: string; peran?: string }) => {
            const peran = (a.peran ?? "").toUpperCase();
            return a.userId !== p.dosenId && !peran.includes("KETUA") && !peran.includes("MAHASISWA");
          })
          .map((a: { user?: { nama?: string }; nama?: string }) => a.user?.nama ?? a.nama)
          .filter(Boolean)
          .join(", ");
        const mhs = anggota
          .filter((a: { peran?: string }) => (a.peran ?? "").toUpperCase().includes("MAHASISWA"))
          .map((a: { user?: { nama?: string }; nama?: string }) => a.user?.nama ?? a.nama)
          .filter(Boolean)
          .join(", ");
        const extra = p.fieldTambahan && typeof p.fieldTambahan === "object" ? p.fieldTambahan : {};
        const drive = String(extra["Tautan Drive"] ?? extra["tautanDrive"] ?? extra["driveLink"] ?? "");

        setProposal({
          code: String(p.id).slice(0, 8).toUpperCase(),
          statusText: labelStatus,
          statusVariant: VARIAN[p.status] ?? "info",
          deadlineText: p.status === "PERLU_REVISI"
            ? "Menunggu perbaikan pengusul"
            : `Diajukan ${formatTanggal(p.createdAt)}`,
          title: p.judul ?? "",
          scheme: p.jenis ?? "—",
          submitDate: formatTanggal(p.createdAt),
          budget: p.anggaran ? `Rp ${Number(p.anggaran).toLocaleString("id-ID")}` : "Belum ada pagu",
          driveLink: drive,
          canRevise: p.status === "PERLU_REVISI",
          stepperSteps: langkah,
          reviewerNotes,
          auditTrail: riwayat.map((r: {
            id?: string;
            aksi?: string;
            keterangan?: string | null;
            status?: string;
            alasan?: string;
            waktu?: string;
            dibuatPada?: string;
            oleh?: { nama?: string } | null;
          }) => ({
            id: r.id ?? String(Math.random()),
            dotColor: "blue" as const,
            title: (r.aksi ?? r.status ?? "Tindakan").replaceAll("_", " "),
            desc: [
              r.keterangan ?? r.alasan ?? "",
              r.oleh?.nama ? `Oleh: ${r.oleh.nama}` : "",
              r.waktu || r.dibuatPada ? formatTanggal(r.waktu ?? r.dibuatPada) : "",
            ].filter(Boolean).join(" · "),
          })),
          metadata: {
            ketua,
            anggotaDosen: dosen || "—",
            mahasiswa: mhs || "—",
            prodi: b1?.data?.proposal?.programStudi?.nama ?? "—",
            bidangFokus: String(extra["Bidang Fokus"] ?? extra["Bidang Riset"] ?? extra["bidangFokus"] ?? "—"),
            durasi: String(extra["Durasi"] ?? extra["durasi"] ?? "—"),
            pagu: p.anggaran ? `Rp ${Number(p.anggaran).toLocaleString("id-ID")}` : "—",
            targetLuaran: String(extra["Target Luaran"] ?? extra["targetLuaran"] ?? "—"),
          },
        });
      } catch {
        /* biarkan placeholder */
      }
    })();
    return () => { batal = true; };
  }, [id]);

  return (
    <div className="flex flex-col gap-6 pb-16 font-montserrat">
      {/* Tombol Navigasi Kembali */}
      <div className="flex items-center justify-between">
        <Link
          href="/dosen/proposal"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#043975] hover:text-[#0384D6] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Usulan</span>
        </Link>
      </div>

      {/* Hero Ringkasan Proposal */}
      <section
        aria-label="Ringkasan Proposal"
        className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row items-start justify-between gap-6 shadow-xs"
      >
        <div className="flex flex-col gap-2 flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <strong className="text-[#043975] text-[14px] font-bold">
              {proposal.code}
            </strong>
            <span className="text-[#C9D3DF]">·</span>
            <StatusBadge variant={proposal.statusVariant}>
              {proposal.statusText}
            </StatusBadge>
            <span className="text-[#C9D3DF]">·</span>
            <span className="text-[12px] text-[#52647A] font-medium">
              {proposal.deadlineText}
            </span>
          </div>

          <h1 className="text-[20px] sm:text-[22px] font-bold text-[#043975] leading-snug my-1">
            {proposal.title}
          </h1>

          <div className="flex items-center gap-2 text-[12px] text-[#52647A] flex-wrap">
            <span>
              Skema: <strong className="text-[#172B43]">{proposal.scheme}</strong>
            </span>
            <span>·</span>
            <span>
              Diajukan:{" "}
              <strong className="text-[#172B43]">{proposal.submitDate}</strong>
            </span>
            <span>·</span>
            <span>
              Pagu Usulan:{" "}
              <strong className="text-[#172B43]">{proposal.budget}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 w-full sm:w-auto shrink-0 min-w-[220px]">
          {proposal.canRevise && (
            <Link
              href={`/dosen/revisi?id=${encodeURIComponent(id)}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors shadow-xs w-full"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Unggah Revisi Proposal</span>
            </Link>
          )}

          {proposal.driveLink ? (
            <a
              href={proposal.driveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors w-full"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Buka Tautan Google Drive</span>
            </a>
          ) : (
            <span className="inline-flex items-center justify-center px-4 py-2.5 border border-[#C9D3DF] bg-[#F8FAFC] text-[#64748B] text-xs font-medium rounded-lg w-full">
              Tautan berkas belum tersedia
            </span>
          )}
        </div>
      </section>

      {/* Alur Progres Siklus Usulan (Connected Progress Stepper) */}
      <ProposalProgressStepper
        steps={proposal.stepperSteps}
        subtitle={`Status saat ini: ${proposal.statusText}`}
      />

      {/* Grid 2 Kolom: Catatan Evaluasi Reviewer & Personalia */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kolom Kiri (2 Kolom): Reviewer Notes & Audit Trail */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Panel Catatan Reviewer */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA] flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[#043975]">
                Catatan Evaluasi Reviewer Independen (Double-Blind)
              </h3>
              <span className="text-[11px] font-semibold text-[#52647A]">
                {proposal.reviewerNotes.length} Catatan Reviewer
              </span>
            </div>

            <div className="p-6 flex flex-col gap-4">
              {proposal.reviewerNotes.length === 0 ? (
                <p className="text-xs text-[#52647A]">
                  Belum ada catatan evaluasi reviewer untuk proposal ini.
                </p>
              ) : (
                proposal.reviewerNotes.map((note) => (
                  <div
                    key={note.id}
                    className="border border-[#E4E9F0] rounded-xl p-4 bg-[#F4F6F9] flex flex-col gap-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-[#043975]">
                        {note.reviewerTag}
                      </span>
                      <StatusBadge variant={note.statusVariant}>
                        {note.statusText}
                      </StatusBadge>
                    </div>

                    <div className="text-[13px] text-[#172B43] leading-relaxed bg-white p-3.5 rounded-lg border border-[#C9D3DF]">
                      <strong className="block mb-1 text-[#043975]">
                        {note.title}
                      </strong>
                      {note.comment}
                    </div>
                  </div>
                ))
              )}

              {proposal.canRevise && (
                <div className="flex justify-end pt-2">
                  <Link
                    href={`/dosen/revisi?id=${encodeURIComponent(id)}`}
                    className="px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
                  >
                    Unggah Naskah Revisi
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Panel Histori Audit Trail */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA]">
              <h3 className="text-[14px] font-bold text-[#043975]">
                Histori Aktivitas Usulan (Audit Trail)
              </h3>
            </div>

            <div className="p-6">
              <ul className="flex flex-col gap-4 relative">
                {proposal.auditTrail.map((item) => (
                  <li key={item.id} className="flex items-start gap-3 text-xs">
                    <div
                      className={cn(
                        "w-2.5 h-2.5 rounded-none mt-1 shrink-0",
                        item.dotColor === "amber"
                          ? "bg-[#FFBF1B]"
                          : "bg-[#0384D6]"
                      )}
                    />
                    <div className="flex flex-col">
                      <strong className="text-[#043975] text-[13px] leading-snug">
                        {item.title}
                      </strong>
                      <span className="text-[#52647A] leading-relaxed mt-0.5">
                        {item.desc}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Kolom Kanan (1 Kolom): Rincian Personalia & Dokumen */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA]">
            <h3 className="text-[14px] font-bold text-[#043975]">
              Rincian Personalia & Dokumen
            </h3>
          </div>

          <div className="p-6 flex flex-col gap-4 text-xs">
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-[120px_1fr] gap-2 pb-2.5 border-b border-dashed border-[#E4E9F0]">
                <span className="text-[#52647A] font-medium">Ketua Pengusul</span>
                <span className="text-[#172B43] font-semibold">
                  {proposal.metadata.ketua}
                </span>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-2 pb-2.5 border-b border-dashed border-[#E4E9F0]">
                <span className="text-[#52647A] font-medium">Dosen Anggota</span>
                <span className="text-[#172B43] font-semibold">
                  {proposal.metadata.anggotaDosen}
                </span>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-2 pb-2.5 border-b border-dashed border-[#E4E9F0]">
                <span className="text-[#52647A] font-medium">Mahasiswa</span>
                <span className="text-[#172B43] font-semibold">
                  {proposal.metadata.mahasiswa}
                </span>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-2 pb-2.5 border-b border-dashed border-[#E4E9F0]">
                <span className="text-[#52647A] font-medium">Program Studi</span>
                <span className="text-[#172B43] font-semibold">
                  {proposal.metadata.prodi}
                </span>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-2 pb-2.5 border-b border-dashed border-[#E4E9F0]">
                <span className="text-[#52647A] font-medium">Bidang Fokus</span>
                <span className="text-[#172B43] font-semibold">
                  {proposal.metadata.bidangFokus}
                </span>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-2 pb-2.5 border-b border-dashed border-[#E4E9F0]">
                <span className="text-[#52647A] font-medium">Durasi Riset</span>
                <span className="text-[#172B43] font-semibold">
                  {proposal.metadata.durasi}
                </span>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-2 pb-2.5 border-b border-dashed border-[#E4E9F0]">
                <span className="text-[#52647A] font-medium">Pagu Usulan</span>
                <span className="text-[#172B43] font-bold text-[#043975]">
                  {proposal.metadata.pagu}
                </span>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-2 pb-2.5 border-b border-dashed border-[#E4E9F0]">
                <span className="text-[#52647A] font-medium">Target Luaran</span>
                <span className="text-[#172B43] font-semibold">
                  {proposal.metadata.targetLuaran}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E4E9F0] flex flex-col gap-1.5">
              <span className="text-[12px] font-bold text-[#043975]">
                Tautan Google Drive Dokumen:
              </span>
              {proposal.driveLink ? (
                <a
                  href={proposal.driveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] text-[#0384D6] hover:underline break-all"
                >
                  {proposal.driveLink}
                </a>
              ) : (
                <span className="text-[12px] text-[#64748B]">
                  Tautan berkas belum tersedia
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

