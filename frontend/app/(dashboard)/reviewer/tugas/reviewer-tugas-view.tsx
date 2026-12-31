"use client";

import * as React from "react";
import Link from "next/link";
import { Search, FileText, FilterX, RotateCcw } from "lucide-react";
import {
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
  LOLOS: "selesai",
  DITERIMA_KAPRODI: "selesai",
  SELESAI: "selesai",
  DITOLAK: "selesai",
};

const LABEL: Record<string, string> = {
  menunggu: "Menunggu Penilaian",
  proses: "Menunggu Keputusan",
  selesai: "Selesai",
};

const LABEL_JENIS: Record<string, string> = {
  PENELITIAN: "Penelitian",
  PENGABDIAN: "Pengabdian",
  KKN: "KKN",
};

const LABEL_REK: Record<string, string> = {
  TERIMA: "Diterima",
  REVISI: "Perlu Revisi",
};

function safeHttpUrl(url?: string | null): string {
  if (!url) return "";
  return /^https?:\/\//i.test(url.trim()) ? url.trim() : "";
}

export function ReviewerTugasView() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [kegiatanFilter, setKegiatanFilter] = React.useState("all");
  const [skemaFilter, setSkemaFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [assignments, setAssignments] = React.useState<ReviewerAssignmentItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  // Data asli dari backend (tahap reviewer saja)
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100");
        const b = await r.json().catch(() => null);
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !Array.isArray(b?.data?.proposals)) {
          setErrorMsg(b?.detail || `Gagal memuat daftar tugas review (status ${r.status}).`);
          return;
        }
        const hasil: ReviewerAssignmentItem[] = [];
        for (const p of b.data.proposals as Array<Record<string, any>>) {
          const myRev = Array.isArray(p.reviews) ? p.reviews[0] : null;
          if (!myRev) continue;
          const sudahDinilai = Boolean(myRev.rekomendasi);
          const st: ReviewerAssignmentItem["status"] = sudahDinilai ? "selesai" : "menunggu";
          const kegiatan = p.jenis === "PENGABDIAN" ? "Pengabdian" as const
            : p.jenis === "KKN" ? "KKN" as const : "Penelitian" as const;
          const ang = p.anggaran ? Number(p.anggaran) : 0;
          const ft = (p.fieldTambahan && typeof p.fieldTambahan === "object" ? p.fieldTambahan : {}) as Record<string, any>;
          const anggotaDb = Array.isArray(p.anggota) ? p.anggota : [];
          const extraTim = Array.isArray(ft.anggotaTim) ? ft.anggotaTim : [];
          const totalAnggota = anggotaDb.length + extraTim.length;
          const rekLabel = myRev.rekomendasi ? (LABEL_REK[String(myRev.rekomendasi)] ?? String(myRev.rekomendasi)) : "";
          hasil.push({
            id: p.id,
            code: String(p.id).slice(0, 8).toUpperCase(),
            scheme: LABEL_JENIS[p.jenis ?? "PENELITIAN"] ?? "Penelitian",
            schemeCode: "PTU",
            assignedDate: tgl(p.createdAt),
            title: p.judul ?? "",
            leader: p.dosen?.nama ?? "—",
            prodi: p.programStudi?.nama ?? "—",
            membersInfo: totalAnggota > 0 ? `${totalAnggota} anggota tim` : "Mandiri (Ketua)",
            proposalPdfUrl: safeHttpUrl(ft["Tautan Drive"]),
            budget: ang > 0 ? `Rp ${ang.toLocaleString("id-ID")}` : "—",
            budgetSource: ft["Jenis Pendanaan"] || p.sumberDana || "",
            deadlineDate: ft.penugasan?.deadline || "—",
            daysRemaining: sudahDinilai ? `Dinilai (${rekLabel})` : "Menunggu telaah",
            status: st,
            statusLabel: sudahDinilai ? `Sudah Dinilai (${rekLabel})` : "Menunggu Penilaian",
            kegiatan,
            actionText: sudahDinilai ? "Lihat Penilaian" : "Nilai Sekarang",
            actionHref: `/reviewer/penilaian/${p.id}`,
          });
        }
        setAssignments(hasil);
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server saat memuat tugas review.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadKey]);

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

      // Filter by skema (aligned to unified Indonesian scheme labels)
      if (skemaFilter !== "all" && item.scheme !== skemaFilter) {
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
                placeholder="Cari judul, dosen, kode..."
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
              <option value="Penelitian">Penelitian</option>
              <option value="Pengabdian">Pengabdian</option>
              <option value="KKN">KKN</option>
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
                  className="text-[11px] text-[#026AA7] hover:underline flex items-center gap-1 font-medium"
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
              <option value="selesai">Sudah Dinilai</option>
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
        {loading ? (
          <div className="py-12 px-4 text-center text-sm text-[#52647A]">
            Memuat daftar tugas review...
          </div>
        ) : errorMsg ? (
          <div className="py-12 px-4 text-center">
            <h3 className="text-sm font-bold text-[#B42318] mb-1">Gagal Memuat Data</h3>
            <p className="text-xs text-[#52647A] max-w-sm mx-auto mb-4">{errorMsg}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Coba Lagi
            </button>
          </div>
        ) : filteredTasks.length > 0 ? (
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
                        {task.prodi} · Anggota: {task.membersInfo}
                      </div>
                      <div>
                        {task.proposalPdfUrl ? (
                          <a
                            href={task.proposalPdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-medium text-[#026AA7] hover:text-[#015384] hover:underline inline-flex items-center gap-1.5"
                          >
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                            <span>Unduh / Buka Naskah Proposal Lengkap (PDF)</span>
                          </a>
                        ) : (
                          <span className="text-xs font-medium text-[#64748B] inline-flex items-center gap-1.5 italic">
                            <FileText className="w-3.5 h-3.5 shrink-0 text-[#94A3B8]" />
                            <span>Belum ada tautan dokumen</span>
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
                            ? "text-[#026AA7]"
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
              {assignments.length === 0
                ? "Belum Ada Penugasan Review"
                : "Tidak Ada Usulan yang Sesuai"}
            </h3>
            <p className="text-xs text-[#52647A] max-w-sm mx-auto mb-4">
              {assignments.length === 0
                ? "Saat ini belum ada proposal yang ditugaskan kepada Anda oleh Admin LPPM."
                : "Tidak ditemukan usulan tugas review dengan kriteria pencarian atau filter yang Anda terapkan."}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilter}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Semua Filter
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
