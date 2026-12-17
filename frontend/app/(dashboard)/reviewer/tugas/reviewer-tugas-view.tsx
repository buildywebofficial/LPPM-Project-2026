"use client";

import * as React from "react";
import Link from "next/link";
import { Search, FileText, ArrowUpDown, FilterX, RotateCcw } from "lucide-react";
import {
  REVIEWER_ASSIGNMENTS,
  type ReviewerAssignmentItem,
} from "@/lib/data/reviewer-tugas-data";

function tgl(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

const PETA_STATUS: Record<string, "menunggu" | "proses" | "selesai"> = {
  MENUNGGU_REVIEW: "menunggu",
  PERLU_KEPUTUSAN: "proses",
  PERLU_REVISI: "menunggu",
  MENUNGGU_SK_ST: "selesai",
  LOLOS: "selesai",
  SELESAI: "selesai",
  DITOLAK: "selesai",
};

const LABEL: Record<string, string> = {
  menunggu: "Menunggu Penilaian",
  proses: "Menunggu Keputusan",
  selesai: "Selesai",
};

const SKEMA_CODE: Record<string, "PTU" | "PDP" | "PKM"> = {
  PENELITIAN: "PTU", PENGABDIAN: "PDP", KKN: "PKM",
};

export function ReviewerTugasView() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [kegiatanFilter, setKegiatanFilter] = React.useState("all");
  const [skemaFilter, setSkemaFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [assignments, setAssignments] = React.useState<ReviewerAssignmentItem[]>([]);

  // Data asli dari backend (tahap reviewer saja)
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100");
        const b = await r.json();
        if (batal || b?.status !== "success" || !Array.isArray(b.data?.proposals)) return;
        const hasil: ReviewerAssignmentItem[] = [];
        const statusNilaiSaya = new Map<string, boolean>();
        const aktifReview = (b.data.proposals as Array<{ id: string; status?: string }>).filter(
          (p) => p.status === "MENUNGGU_REVIEW"
        );
        if (aktifReview.length > 0) {
          await Promise.all(
            aktifReview.map(async (p) => {
              try {
                const rr = await fetch(`/api/proposal/${p.id}/review`);
                const br = await rr.json();
                if (
                  br?.status === "success" &&
                  Boolean(br.data?.nilaiSaya?.rekomendasi || br.data?.nilaiSaya?.skor != null)
                ) {
                  statusNilaiSaya.set(p.id, true);
                }
              } catch { /* abaikan */ }
            })
          );
        }
        if (batal) return;

        for (const p of b.data.proposals as Array<{
          id: string; jenis?: string; judul?: string; anggaran?: number | string | null;
          status?: string; createdAt?: string;
          dosen?: { nama?: string }; programStudi?: { nama?: string };
          fieldTambahan?: Record<string, unknown> | null;
          _count?: { anggota?: number };
        }>) {
          const baseStatus = PETA_STATUS[p.status ?? ""];
          if (!baseStatus || p.status === "DITOLAK" || p.status === "SELESAI") continue;
          const sudahNilaiSaya = p.status === "MENUNGGU_REVIEW" && statusNilaiSaya.get(p.id) === true;
          const st = sudahNilaiSaya ? "proses" : baseStatus;
          const kegiatan = p.jenis === "PENGABDIAN" ? "Pengabdian" as const
            : p.jenis === "KKN" ? "KKN" as const : "Penelitian" as const;
          const extra = p.fieldTambahan && typeof p.fieldTambahan === "object" ? p.fieldTambahan : {};
          const driveUrl = String(extra["Tautan Drive"] ?? extra["tautanDrive"] ?? extra["driveLink"] ?? "");
          const nominal = Number(p.anggaran ?? 0);
          hasil.push({
            id: p.id,
            code: p.id.slice(0, 8).toUpperCase(),
            scheme: p.jenis ?? "PENELITIAN",
            schemeCode: SKEMA_CODE[p.jenis ?? "PENELITIAN"] ?? "PTU",
            assignedDate: tgl(p.createdAt),
            title: p.judul ?? "",
            leader: p.dosen?.nama ?? "—",
            prodi: p.programStudi?.nama ?? "—",
            membersInfo: p._count?.anggota ? `${p._count.anggota} anggota` : "",
            proposalPdfUrl: driveUrl,
            budget: Number.isFinite(nominal) && nominal > 0 ? `Rp ${nominal.toLocaleString("id-ID")}` : "—",
            budgetSource: "",
            deadlineDate: "—",
            daysRemaining: "—",
            status: st,
            statusLabel: sudahNilaiSaya ? "Menunggu Reviewer Lain" : (LABEL[st] ?? st),
            kegiatan,
            actionText: st === "menunggu" ? "Nilai Usulan" : sudahNilaiSaya ? "Lihat Penilaian" : "Lihat Detail",
            actionHref: `/reviewer/penilaian/${p.id}`,
          });
        }
        setAssignments(hasil);
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);

  const filteredTasks = React.useMemo(() => {
    return assignments.filter((item) => {
      // Search by title, leader, or code
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesQuery =
          item.title.toLowerCase().includes(query) ||
          item.leader.toLowerCase().includes(query) ||
          item.code.toLowerCase().includes(query);
        if (!matchesQuery) return false;
      }

      // Filter by kegiatan
      if (kegiatanFilter !== "all" && item.kegiatan !== kegiatanFilter) {
        return false;
      }

      // Filter by skema code
      if (skemaFilter !== "all" && item.schemeCode !== skemaFilter) {
        return false;
      }

      // Filter by status
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [assignments, searchQuery, kegiatanFilter, skemaFilter, statusFilter]);

  const handleResetFilter = () => {
    setSearchQuery("");
    setKegiatanFilter("all");
    setSkemaFilter("all");
    setStatusFilter("all");
  };

  const isFiltered =
    Boolean(searchQuery.trim()) ||
    kegiatanFilter !== "all" ||
    skemaFilter !== "all" ||
    statusFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl font-bold text-[#043975]">
          Daftar Usulan Ditugaskan
        </h1>
        <p className="text-sm text-[#52647A] mt-1">
          Daftar usulan proposal hibah internal yang ditugaskan kepada Anda untuk telaah substantif.
        </p>
      </div>

      {/* Filter Panel Interaktif */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {/* Input Pencarian */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="search-input"
              className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
            >
              Cari Judul / Nama Pengusul:
            </label>
            <div className="relative">
              <input
                id="search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ketik kata kunci usulan atau nama dosen pengusul..."
                suppressHydrationWarning
                className="w-full text-sm pl-9 pr-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors"
              />
              <Search className="w-4 h-4 text-[#52647A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Filter Jenis Kegiatan */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filter-kegiatan"
              className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
            >
              Jenis Kegiatan:
            </label>
            <select
              id="filter-kegiatan"
              value={kegiatanFilter}
              onChange={(e) => setKegiatanFilter(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors"
            >
              <option value="all">Semua Jenis Kegiatan</option>
              <option value="Penelitian">Penelitian</option>
              <option value="Pengabdian">Pengabdian Masyarakat</option>
              <option value="KKN">KKN Tematik</option>
            </select>
          </div>

          {/* Filter Skema Hibah */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filter-skema"
              className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
            >
              Skema Hibah:
            </label>
            <select
              id="filter-skema"
              value={skemaFilter}
              onChange={(e) => setSkemaFilter(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors"
            >
              <option value="all">Semua Skema</option>
              <option value="PTU">Penelitian Terapan (PTU)</option>
              <option value="PDP">Dosen Pemula (PDP)</option>
              <option value="PKM">Pengabdian (PKM)</option>
            </select>
          </div>

          {/* Filter Status Penilaian */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="filter-status"
                className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
              >
                Status Penilaian:
              </label>
              {isFiltered && (
                <button
                  type="button"
                  onClick={handleResetFilter}
                  className="text-[11px] text-[#0384D6] hover:underline flex items-center gap-1 font-medium"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors"
            >
              <option value="all">Semua Status</option>
              <option value="menunggu">Menunggu Penilaian</option>
              <option value="proses">Draf Penilaian</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabel Tugas Review Proposal */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        {/* Panel Header */}
        <div className="px-6 py-4.5 border-b border-[#C9D3DF] bg-[#EAF3FA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#043975]">
              Daftar Usulan Aktif
            </h2>
            <div className="text-xs text-[#52647A] font-medium mt-0.5">
              Seluruh usulan telah diverifikasi kelengkapan administrasinya oleh Admin LPPM dan Kaprodi.
            </div>
          </div>
          <span className="text-xs font-bold text-[#043975] shrink-0 self-start sm:self-auto">
            {filteredTasks.length} Usulan Tersedia
          </span>
        </div>

        {/* Table Body */}
        {filteredTasks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-[#C9D3DF] bg-white">
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[150px]">
                    Kode & Skema
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px]">
                    Detail Proposal & Tim Pengusul
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[140px]">
                    Pagu Anggaran
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[140px]">
                    Batas Waktu
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[160px]">
                    Status Review
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[160px] text-center">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0]">
                {filteredTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="hover:bg-[#F8FAFD] transition-colors"
                  >
                    {/* Kode & Skema */}
                    <td className="px-5 py-4.5 align-middle">
                      <div className="font-bold text-[#043975]">{task.code}</div>
                      <div className="text-[11px] text-[#52647A]">
                        {task.scheme}
                      </div>
                      <div className="text-[10px] text-[#64748B] mt-1">
                        Ditugaskan: {task.assignedDate}
                      </div>
                    </td>

                    {/* Detail Proposal & Tim */}
                    <td className="px-5 py-4.5 align-middle">
                      <div className="font-bold text-[#043975] mb-1 text-sm leading-snug">
                        {task.title}
                      </div>
                      <div className="text-xs text-[#52647A] mb-1.5">
                        Ketua Pengusul:{" "}
                        <strong className="text-[#172B43]">{task.leader}</strong> ·{" "}
                        {task.prodi}
                        {task.membersInfo ? ` · ${task.membersInfo}` : ""}
                      </div>
                      <div>
                        {task.proposalPdfUrl ? (
                          <a
                            href={task.proposalPdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-medium text-[#0384D6] hover:text-[#026BB0] hover:underline inline-flex items-center gap-1.5"
                          >
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                            <span>Unduh / Buka Naskah Proposal Lengkap (PDF)</span>
                          </a>
                        ) : (
                          <span className="text-xs text-[#64748B] inline-flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                            <span>Tautan naskah belum tersedia</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Pagu Anggaran */}
                    <td className="px-5 py-4.5 align-middle">
                      <div className="font-bold text-[#043975] text-sm">
                        {task.budget}
                      </div>
                      <div className="text-[11px] text-[#52647A]">
                        {task.budgetSource}
                      </div>
                    </td>

                    {/* Batas Waktu */}
                    <td className="px-5 py-4.5 align-middle">
                      <div
                        className={`text-xs ${
                          task.isUrgent
                            ? "font-bold text-[#B42318]"
                            : "font-semibold text-[#172B43]"
                        }`}
                      >
                        {task.deadlineDate}
                      </div>
                      <div className="text-[11px] text-[#52647A]">
                        {task.daysRemaining}
                      </div>
                    </td>

                    {/* Status Review (Clean Typography - No Pill Badges) */}
                    <td className="px-5 py-4.5 align-middle">
                      <span
                        className={`text-xs font-bold tracking-[0.3px] inline-block ${
                          task.status === "menunggu"
                            ? "text-[#854D0E]"
                            : task.status === "proses"
                            ? "text-[#0384D6]"
                            : "text-[#166534]"
                        }`}
                      >
                        {task.statusLabel}
                      </span>
                    </td>

                    {/* Aksi */}
                    <td className="px-5 py-4.5 align-middle text-center">
                      <Link
                        href={task.actionHref}
                        className="inline-block w-full px-3.5 py-2 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-2xs text-center"
                      >
                        {task.actionText}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty State */
          <div className="py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#EAF3FA] text-[#043975] flex items-center justify-center mx-auto mb-3">
              <FilterX className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-[#043975] mb-1">
              Tidak Ada Usulan yang Sesuai
            </h3>
            <p className="text-xs text-[#52647A] max-w-sm mx-auto mb-4">
              Tidak ditemukan usulan tugas review dengan kriteria pencarian atau filter yang Anda terapkan.
            </p>
            <button
              type="button"
              onClick={handleResetFilter}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Semua Filter
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
