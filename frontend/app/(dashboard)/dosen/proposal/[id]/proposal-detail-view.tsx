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
  MENUNGGU_VERIFIKASI_ADMIN: "info",
  MENUNGGU_REVIEW: "info",
  PERLU_KEPUTUSAN: "warning",
  MENUNGGU_SK_ST: "success",
  LOLOS: "success",
  DITOLAK: "danger",
  SELESAI: "success",
};

const TEKS: Record<string, string> = {
  DRAFT: "Masih Draf",
  PERLU_REVISI: "Perlu Revisi",
  MENUNGGU_VERIFIKASI_KAPRODI: "Menunggu Verifikasi Kaprodi",
  MENUNGGU_VERIFIKASI_ADMIN: "Menunggu Verifikasi Admin",
  MENUNGGU_REVIEW: "Dalam Penilaian Reviewer",
  PERLU_KEPUTUSAN: "Menunggu Keputusan Pleno",
  MENUNGGU_SK_ST: "Menunggu Penerbitan SK/ST",
  LOLOS: "Lolos Didanai",
  DITOLAK: "Ditolak",
  SELESAI: "Selesai",
};

const TAHAP = [
  "Pengajuan Usulan",
  "Verifikasi Admin",
  "Verifikasi Kaprodi",
  "Peninjauan Reviewer",
  "Penerbitan SK/ST",
];

const LABEL_JENIS: Record<string, string> = {
  PENELITIAN: "Penelitian",
  PENGABDIAN: "Pengabdian Masyarakat",
  KKN: "Kuliah Kerja Nyata (KKN)",
};

const LABEL_LUARAN: Record<string, string> = {
  sinta1: "Artikel Jurnal Nasional SINTA 1",
  sinta2: "Artikel Jurnal Nasional SINTA 2",
  sinta3: "Artikel Jurnal Nasional SINTA 3",
  sinta4: "Artikel Jurnal Nasional SINTA 4",
  sinta5: "Artikel Jurnal Nasional SINTA 5",
  sinta6: "Artikel Jurnal Nasional SINTA 6",
  sinta56: "Artikel Jurnal Nasional SINTA 5 / 6",
  scopus: "Artikel Jurnal Internasional Bereputasi (Scopus / WoS)",
  prosiding: "Artikel Prosiding Seminar Nasional / Internasional",
  hki: "Hak Cipta Perangkat Lunak / Paten Sederhana",
  buku: "Buku Ajar / Buku Referensi ber-ISBN",
  produk: "Produk / Prototipe Teknologi Tepat Guna",
};

const LABEL_AKSI: Record<string, string> = {
  buat_proposal: "Pembuatan Draf Proposal",
  ubah_proposal: "Pembaruan Data Proposal",
  submit: "Pengajuan Proposal Dikirim",
  verifikasi: "Verifikasi Berkas & Kelayakan",
  tugaskan_reviewer: "Penugasan Tim Reviewer",
  review: "Penilaian Substantif Reviewer",
  hasil_kombinasi: "Konsolidasi Hasil Penilaian Reviewer",
  keputusan: "Keputusan Rapat Pleno LPPM",
  keputusan_rapat: "Keputusan Rapat Pleno LPPM",
  isi_sumber_dana: "Penetapan Sumber Pendanaan",
  generate_sk: "Penerbitan Surat Keputusan (SK)",
  generate_st: "Penerbitan Surat Tugas (ST)",
  revisi: "Pengiriman Naskah Revisi",
};

function rapikanTeksAudit(teks: string): string {
  return teks
    .replace(/TERIMA_TERIMA\s*->\s*status\s*LOLOS/gi, "Kedua reviewer merekomendasikan Terima, usulan lolos")
    .replace(/ADA_REVISI\s*->\s*status\s*PERLU_REVISI/gi, "Terdapat rekomendasi Revisi, perlu perbaikan naskah")
    .replace(/TERIMA_TOLAK\s*->\s*status\s*PERLU_KEPUTUSAN/gi, "Perbedaan rekomendasi reviewer, menunggu rapat pleno")
    .replace(/MENUNGGU_VERIFIKASI_KAPRODI/g, "Menunggu Verifikasi Kaprodi")
    .replace(/MENUNGGU_VERIFIKASI_ADMIN/g, "Menunggu Verifikasi Admin")
    .replace(/MENUNGGU_REVIEW/g, "Menunggu Penilaian Reviewer")
    .replace(/PERLU_KEPUTUSAN/g, "Menunggu Keputusan Pleno")
    .replace(/PERLU_REVISI/g, "Perlu Revisi")
    .replace(/MENUNGGU_SK_ST/g, "Menunggu Penerbitan SK/ST")
    .replace(/\bLOLOS\b/g, "Lolos Didanai")
    .replace(/\bDITOLAK\b/g, "Ditolak")
    .replace(/\bINTERNAL\b/g, "Dana Internal")
    .replace(/\bEKSTERNAL\b/g, "Dana Eksternal")
    .replace(/\bMANDIRI\b/g, "Dana Mandiri");
}

// Indeks tahap aktif (0..4) berdasarkan status state machine backend (Dosen -> Admin -> Kaprodi -> Reviewer -> SK/ST)
const POSISI_STATUS: Record<string, number> = {
  DRAFT: 0,
  MENUNGGU_VERIFIKASI_ADMIN: 1,
  MENUNGGU_VERIFIKASI_KAPRODI: 2,
  PERLU_REVISI: 2,
  MENUNGGU_REVIEW: 3,
  PERLU_KEPUTUSAN: 3,
  LOLOS: 4,
  MENUNGGU_SK_ST: 4,
  DITOLAK: 3,
  SELESAI: 5,
};

export function ProposalDetailView({ id }: ProposalDetailViewProps) {
  const [proposal, setProposal] = React.useState<ProposalDetail>({
    ...DEFAULT_PROPOSAL_DETAIL,
    code: decodeURIComponent(id) || DEFAULT_PROPOSAL_DETAIL.code,
  });

  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const kode = decodeURIComponent(id);
        const [r1, r2, r3] = await Promise.all([
          fetch(`/api/proposal/${kode}`),
          fetch(`/api/proposal/${kode}/anggota`),
          fetch(`/api/proposal/${kode}/riwayat`),
        ]);
        const [b1, b2, b3] = await Promise.all([r1.json(), r2.json(), r3.json()]);
        const p = b1?.data?.proposal;
        if (batal || !p) return;

        const reviewsRaw = Array.isArray(b1?.data?.reviews) ? b1.data.reviews : [];
        const verifikasiRaw = Array.isArray(b1?.data?.riwayat) ? b1.data.riwayat : [];
        const hasST = Boolean(p.dokumen?.nomorSt);
        const hasEnteredReview =
          reviewsRaw.length > 0 ||
          ["MENUNGGU_REVIEW", "PERLU_KEPUTUSAN", "LOLOS", "MENUNGGU_SK_ST", "SELESAI"].includes(p.status);
        const pos = hasST
          ? 5
          : p.status === "PERLU_REVISI"
            ? reviewsRaw.length > 0
              ? 3
              : verifikasiRaw.some((v: { tahap?: string; keputusan?: string }) => v.tahap === "KAPRODI" && v.keputusan === "REVISI")
                ? 2
                : 1
            : (POSISI_STATUS[p.status] ?? 0);
        const langkah = TAHAP.map((nama, i) => {
          const isCompleted = i < pos;
          const isCurrent = i === pos;
          return {
            order: `Tahap ${i + 1}`,
            name: nama,
            meta: isCompleted
              ? (i === 4 && hasST ? "ST Terbit" : "Selesai")
              : isCurrent
                ? (TEKS[p.status] ?? p.status)
                : "Menunggu",
            state: (isCompleted ? "completed" : isCurrent ? "current" : "pending") as
              | "completed"
              | "current"
              | "pending",
          };
        });

        const ft = (p.fieldTambahan && typeof p.fieldTambahan === "object" ? p.fieldTambahan : {}) as Record<string, any>;
        const anggotaDb = Array.isArray(b2?.data?.anggota) ? b2.data.anggota : (Array.isArray(p.anggota) ? p.anggota : []);
        const extraTim = Array.isArray(ft.anggotaTim) ? ft.anggotaTim : [];
        const extraMhs = Array.isArray(ft.anggotaMahasiswa) ? ft.anggotaMahasiswa : [];
        const semuaMahasiswa = extraMhs
          .map((m: any) =>
            m?.nama ? `${m.nama}${m.nim ? ` (${m.nim})` : ""}${m.prodi ? ` · ${m.prodi}` : ""}` : ""
          )
          .filter(Boolean)
          .join(", ");

        const ketua = p.dosen?.nama
          ? `${p.dosen.nama}${p.dosen.nidn ? ` (${p.dosen.nidn})` : ""}`
          : "—";

        const namaAnggotaDb = anggotaDb
          .map((a: any) => a.user?.nama ?? a.nama ?? "")
          .filter(Boolean);
        const namaAnggotaExtra = extraTim
          .map((m: any) => (m?.nama ? `${m.nama}${m.nidn ? ` (${m.nidn})` : ""}` : ""))
          .filter((s: string) => s && !namaAnggotaDb.some((n: string) => s.startsWith(n)));
        const semuaAnggota = [...namaAnggotaDb, ...namaAnggotaExtra].join(", ");

        const riwayat = Array.isArray(b3?.data?.riwayat) ? b3.data.riwayat : [];
        const durasi =
          ft.Durasi ||
          (ft["Tanggal Mulai"] && ft["Tanggal Selesai"]
            ? `${ft["Tanggal Mulai"]} s/d ${ft["Tanggal Selesai"]}`
            : "—");
        const rawLuaran = ft["Target Luaran"] ? (LABEL_LUARAN[String(ft["Target Luaran"])] ?? String(ft["Target Luaran"])) : "";
        const targetLuaran = [rawLuaran, ft["Nama Jurnal Target"]]
          .filter(Boolean)
          .join(" — ") || "—";

        const reviewerNotes = reviewsRaw.map((rev: { id?: string; urutanReviewer?: number; rekomendasi?: string | null; catatan?: string | null }) => {
          const rek = String(rev.rekomendasi ?? "").toUpperCase();
          const statusVariant: "success" | "warning" | "danger" | "info" =
            rek === "TERIMA" ? "success" : rek === "REVISI" ? "warning" : rek === "TOLAK" ? "danger" : "info";
          const statusText =
            rek === "TERIMA" ? "Direkomendasikan Diterima" : rek === "REVISI" ? "Perlu Revisi" : rek === "TOLAK" ? "Ditolak" : "Menunggu";
          return {
            id: rev.id ?? `rev-${rev.urutanReviewer}`,
            reviewerTag: `Reviewer ${rev.urutanReviewer ?? ""}`.trim(),
            statusVariant,
            statusText,
            title: "Catatan Telaah Substantif",
            comment: rev.catatan?.trim() || "Tidak ada catatan tambahan dari reviewer.",
          };
        });

        const verificationNotes = verifikasiRaw
          .filter((v: { keputusan?: string; catatan?: string | null }) =>
            v.keputusan === "REVISI" || v.keputusan === "TOLAK" || (v.catatan && String(v.catatan).trim() !== "")
          )
          .map((v: { tahap?: string; keputusan?: string; catatan?: string | null; createdAt?: string; verifikator?: { nama?: string } | null }, idx: number) => {
            const kep = String(v.keputusan ?? "").toUpperCase();
            const statusVariant: "success" | "warning" | "danger" | "info" =
              kep === "REVISI" ? "warning" : kep === "TOLAK" ? "danger" : "success";
            const keputusan =
              kep === "REVISI" ? "Perlu Revisi" : kep === "TOLAK" ? "Ditolak" : "Disetujui";
            const tahap =
              v.tahap === "KAPRODI" ? "Kaprodi" : v.tahap === "ADMIN" ? "Admin LPPM" : String(v.tahap ?? "Verifikator");
            return {
              id: `verif-${idx}-${v.tahap ?? ""}`,
              tahap,
              verifikatorNama: v.verifikator?.nama || tahap,
              keputusan,
              statusVariant,
              catatan: v.catatan?.trim() || "Tidak ada catatan tertulis dari verifikator.",
              tanggal: formatTanggal(v.createdAt),
            };
          });

        document.title = `Detail Usulan ${String(p.id ?? kode).slice(0, 8).toUpperCase()} · LPPM STIKOM PGRI Banyuwangi`;

        setProposal({
          id: String(p.id ?? kode),
          code: String(p.id ?? kode).slice(0, 8).toUpperCase(),
          statusText: hasST ? "ST Terbit" : (TEKS[p.status] ?? p.status),
          statusVariant: VARIAN[p.status] ?? "info",
          deadlineText: p.status === "PERLU_REVISI"
            ? "Batas perbaikan menyusul"
            : `Diajukan ${formatTanggal(p.createdAt)}`,
          title: p.judul ?? "",
          scheme: LABEL_JENIS[p.jenis] ?? p.jenis ?? "—",
          submitDate: formatTanggal(p.createdAt),
          budget: p.anggaran && Number(p.anggaran) > 0 ? `Rp ${Number(p.anggaran).toLocaleString("id-ID")}` : "Belum ada pagu",
          driveLink: ft["Tautan Drive"] || "",
          canRevise: p.status === "PERLU_REVISI",
          hasEnteredReview,
          stepperSteps: langkah,
          verificationNotes,
          reviewerNotes,
          auditTrail: riwayat.map((r: { id?: string; aksi?: string; keterangan?: string; status?: string; alasan?: string; dibuatPada?: string }) => ({
            id: r.id ?? String(Math.random()),
            dotColor: "blue" as const,
            title: LABEL_AKSI[String(r.aksi ?? "").toLowerCase()] ?? TEKS[String(r.status ?? "")] ?? r.aksi ?? "Aktivitas Usulan",
            desc: [rapikanTeksAudit(r.keterangan ?? r.alasan ?? ""), r.dibuatPada ? formatTanggal(r.dibuatPada) : ""].filter(Boolean).join(" · "),
          })),
          metadata: {
            ketua,
            anggotaDosen: semuaAnggota || "—",
            mahasiswa: semuaMahasiswa || "—",
            prodi: p.programStudi?.nama ?? "—",
            bidangFokus: ft["Bidang Riset"] || ft["Bidang Fokus"] || LABEL_JENIS[p.jenis] || p.jenis || "—",
            durasi,
            pagu: p.anggaran && Number(p.anggaran) > 0 ? `Rp ${Number(p.anggaran).toLocaleString("id-ID")}` : "—",
            targetLuaran,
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
              href={proposal.id ? `/dosen/revisi?id=${encodeURIComponent(proposal.id)}` : "/dosen/revisi"}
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
            <span className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#E4E9F0] bg-[#F8FAFC] text-[#64748B] text-xs font-semibold rounded-lg w-full">
              <span>Belum ada tautan dokumen</span>
            </span>
          )}
        </div>
      </section>

      {/* Alur Progres Siklus Usulan (Connected Progress Stepper) */}
      <ProposalProgressStepper
        steps={proposal.stepperSteps}
        subtitle={`Status saat ini: ${proposal.statusText}.`}
      />

      {/* Grid 2 Kolom: Catatan Evaluasi Reviewer & Personalia */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kolom Kiri (2 Kolom): Catatan Verifikasi, Reviewer Notes & Audit Trail */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Panel Catatan Verifikasi (Admin LPPM / Kaprodi) */}
          {proposal.verificationNotes.length > 0 && (
            <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
              <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA] flex items-center justify-between">
                <h3 className="text-[14px] font-bold text-[#043975]">
                  Catatan Verifikasi (Admin LPPM / Kaprodi)
                </h3>
                <span className="text-[11px] font-semibold text-[#52647A]">
                  {proposal.verificationNotes.length} Catatan Verifikasi
                </span>
              </div>

              <div className="p-6 flex flex-col gap-4">
                {proposal.verificationNotes.map((note) => (
                  <div
                    key={note.id}
                    className="border border-[#E4E9F0] rounded-xl p-4 bg-[#F4F6F9] flex flex-col gap-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-[#043975]">
                        {note.tahap} — {note.verifikatorNama}
                        {note.tanggal !== "—" ? ` · ${note.tanggal}` : ""}
                      </span>
                      <StatusBadge variant={note.statusVariant}>
                        {note.keputusan}
                      </StatusBadge>
                    </div>

                    <div className="text-[13px] text-[#172B43] leading-relaxed bg-white p-3.5 rounded-lg border border-[#C9D3DF]">
                      {note.catatan}
                    </div>
                  </div>
                ))}

                {proposal.canRevise && proposal.reviewerNotes.length === 0 && (
                  <div className="flex justify-end pt-2">
                    <Link
                      href={proposal.id ? `/dosen/revisi?id=${encodeURIComponent(proposal.id)}` : "/dosen/revisi"}
                      className="px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
                    >
                      Unggah Naskah Revisi
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Panel Catatan Reviewer — hanya tampil jika sudah masuk tahap review atau ada catatan reviewer */}
          {(proposal.hasEnteredReview || proposal.reviewerNotes.length > 0) && (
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
                <div className="rounded-xl border border-dashed border-[#C9D3DF] bg-[#F8FAFC] p-5 text-center text-xs text-[#52647A]">
                  Belum ada catatan evaluasi dari reviewer. Catatan telaah substantif akan muncul di sini setelah penilaian reviewer selesai.
                </div>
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
                    href={proposal.id ? `/dosen/revisi?id=${encodeURIComponent(proposal.id)}` : "/dosen/revisi"}
                    className="px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
                  >
                    Unggah Naskah Revisi
                  </Link>
                </div>
              )}
            </div>
          </div>
          )}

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
                <span className="text-[12px] text-[#64748B] italic">
                  Belum ada tautan dokumen dilampirkan.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

