"use client";

import * as React from "react";
import { Search, RotateCcw, FilterX, FileText, X } from "lucide-react";
import {
  REVIEWER_HISTORY_ITEMS,
  type ReviewerHistoryItem,
} from "@/lib/data/reviewer-riwayat-data";

const PETA_KEPUTUSAN: Record<string, ReviewerHistoryItem["decision"]> = {
  LOLOS: "diterima",
  SELESAI: "diterima",
  MENUNGGU_SK_ST: "diterima",
  PERLU_KEPUTUSAN: "revisi",
  PERLU_REVISI: "revisi",
  MENUNGGU_REVIEW: "revisi",
  DITOLAK: "ditolak",
};
const LABEL_KHUSUS: Record<string, string> = {
  PERLU_KEPUTUSAN: "Menunggu Keputusan",
  MENUNGGU_REVIEW: "Dalam Penilaian",
};
const LABEL_KEPUTUSAN: Record<ReviewerHistoryItem["decision"], string> = {
  diterima: "Diterima",
  revisi: "Perlu Revisi",
  ditolak: "Ditolak",
};

function tglPendek(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

export function ReviewerRiwayatView() {
  const [items, setItems] = React.useState<ReviewerHistoryItem[]>(
    []
  );

  // Riwayat review milik reviewer yang login (endpoint backend sudah difilter
  // hanya proposal yang menjadi tugas reviewer).
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100");
        const b = await r.json();
        if (batal || b?.status !== "success" || !Array.isArray(b.data?.proposals)) return;
        setItems((b.data.proposals as Array<Record<string, any>>).map(p => {
          const decision = PETA_KEPUTUSAN[p.status] ?? "revisi";
          const ang = p.anggaran ? `Rp${Number(p.anggaran).toLocaleString("id-ID")}` : "—";
          const schemeCode: ReviewerHistoryItem["schemeCode"] =
            p.jenis === "PENGABDIAN" ? "PKM" : p.jenis === "KKN" ? "PTU" : "PDP";
          return {
            id: p.id,
            code: String(p.id).slice(0, 8).toUpperCase(),
            year: String(p.createdAt ?? "").slice(0, 4) || "—",
            scheme: p.jenis ?? "—",
            schemeCode,
            title: p.judul ?? "",
            author: p.dosen?.nama ?? "—",
            prodi: p.programStudi?.nama ?? "—",
            decision,
            decisionLabel: LABEL_KHUSUS[p.status] ?? LABEL_KEPUTUSAN[decision],
            budget: ang,
            date: tglPendek(p.createdAt),
            strengths: "",
            notes: "",
          };
        }));
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [yearFilter, setYearFilter] = React.useState("all");
  const [schemeFilter, setSchemeFilter] = React.useState("all");
  const [decisionFilter, setDecisionFilter] = React.useState("all");
  const [selectedItem, setSelectedItem] =
    React.useState<ReviewerHistoryItem | null>(null);
  const [catatanDetail, setCatatanDetail] = React.useState<{
    loading: boolean;
    rekomendasi?: string | null;
    skor?: number | null;
    catatan?: string | null;
  }>({ loading: false });

  const bukaDetailCatatan = async (item: ReviewerHistoryItem) => {
    setSelectedItem(item);
    setCatatanDetail({ loading: true });
    try {
      const r = await fetch(`/api/proposal/${item.id}/review`);
      const b = await r.json();
      const nilai = b?.data?.nilaiSaya;
      setCatatanDetail({
        loading: false,
        rekomendasi: nilai?.rekomendasi ?? null,
        skor: typeof nilai?.skor === "number" ? nilai.skor : null,
        catatan: nilai?.catatan ?? null,
      });
    } catch {
      setCatatanDetail({ loading: false });
    }
  };

  const yearOptions = React.useMemo(() => {
    const years = Array.from(
      new Set(items.map((item) => item.year).filter((y) => /^\d{4}$/.test(y)))
    ).sort((a, b) => Number(b) - Number(a));
    return years.length ? years : ["2026"];
  }, [items]);

  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      // Search by title, author, or code
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesQuery =
          item.title.toLowerCase().includes(query) ||
          item.author.toLowerCase().includes(query) ||
          item.code.toLowerCase().includes(query);
        if (!matchesQuery) return false;
      }

      // Filter by year
      if (yearFilter !== "all" && item.year !== yearFilter) {
        return false;
      }

      // Filter by scheme code
      if (schemeFilter !== "all" && item.schemeCode !== schemeFilter) {
        return false;
      }

      // Filter by decision
      if (decisionFilter !== "all" && item.decision !== decisionFilter) {
        return false;
      }

      return true;
    });
  }, [items, searchQuery, yearFilter, schemeFilter, decisionFilter]);

  const handleResetFilter = () => {
    setSearchQuery("");
    setYearFilter("all");
    setSchemeFilter("all");
    setDecisionFilter("all");
  };

  const isFiltered =
    Boolean(searchQuery.trim()) ||
    yearFilter !== "all" ||
    schemeFilter !== "all" ||
    decisionFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl font-bold text-[#043975]">
          Riwayat Rekam Jejak Penilaian Reviewer
        </h1>
        <p className="text-sm text-[#52647A] mt-1">
          Arsip usulan proposal yang telah selesai dievaluasi substantif oleh Anda.
        </p>
      </div>

      {/* Filter Panel Interaktif */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {/* Pencarian Judul / Dosen */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="search-history"
              className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
            >
              Cari Judul / Dosen:
            </label>
            <div className="relative">
              <input
                id="search-history"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ketik judul proposal atau nama pengusul..."
                suppressHydrationWarning
                className="w-full text-sm pl-9 pr-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors"
              />
              <Search className="w-4 h-4 text-[#52647A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Filter Tahun Periode */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filter-tahun"
              className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
            >
              Tahun Periode:
            </label>
            <select
              id="filter-tahun"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors"
            >
              <option value="all">Semua Tahun</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  Tahun {y}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Skema Hibah */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filter-skema-history"
              className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
            >
              Skema Hibah:
            </label>
            <select
              id="filter-skema-history"
              value={schemeFilter}
              onChange={(e) => setSchemeFilter(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors"
            >
              <option value="all">Semua Skema</option>
              <option value="PTU">Penelitian Terapan (PTU)</option>
              <option value="PDP">Dosen Pemula (PDP)</option>
              <option value="PKM">Pengabdian (PKM)</option>
            </select>
          </div>

          {/* Filter Keputusan Reviewer */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="filter-rekomendasi"
                className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px]"
              >
                Keputusan Reviewer:
              </label>
              {isFiltered && (
                <button
                  type="button"
                  onClick={handleResetFilter}
                  className="text-[11px] text-[#0384D6] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
            <select
              id="filter-rekomendasi"
              value={decisionFilter}
              onChange={(e) => setDecisionFilter(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] outline-none focus:border-[#0384D6] transition-colors"
            >
              <option value="all">Semua Keputusan</option>
              <option value="diterima">Diterima Penuh</option>
              <option value="revisi">Diterima dengan Revisi</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabel Riwayat Penilaian */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        {/* Panel Header */}
        <div className="px-6 py-4.5 border-b border-[#C9D3DF] bg-[#EAF3FA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#043975]">
              Daftar Arsip Evaluasi Proposal ({filteredItems.length} Usulan Selesai)
            </h2>
            <div className="text-xs text-[#52647A] font-medium mt-0.5">
              Data terekam pada berita acara penetapan hibah institusi LPPM STIKOM PGRI Banyuwangi.
            </div>
          </div>
          <span className="text-xs font-bold text-[#043975] shrink-0 self-start sm:self-auto">
            {filteredItems.length} Usulan Ditemukan
          </span>
        </div>

        {/* Tabel Data */}
        {filteredItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-[#C9D3DF] bg-white">
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[140px]">
                    Kode & Tahun
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px]">
                    Judul Usulan & Pengusul
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[160px]">
                    Keputusan Reviewer
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[140px]">
                    Pagu Usulan
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[130px]">
                    Tanggal Nilai
                  </th>
                  <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[130px] text-center">
                    Catatan
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0]">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F8FAFD] transition-colors"
                  >
                    {/* Kode & Tahun */}
                    <td className="px-5 py-4.5 align-middle">
                      <div className="font-bold text-[#043975]">{item.code}</div>
                      <div className="text-[11px] text-[#52647A]">
                        {item.schemeCode} · {item.year}
                      </div>
                    </td>

                    {/* Judul & Pengusul */}
                    <td className="px-5 py-4.5 align-middle">
                      <div className="font-bold text-[#043975] mb-1 leading-snug">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#52647A]">
                        Pengusul:{" "}
                        <strong className="text-[#172B43]">{item.author}</strong> ·{" "}
                        {item.prodi}
                      </div>
                    </td>

                    {/* Keputusan Reviewer (Clean Plain Typography) */}
                    <td className="px-5 py-4.5 align-middle">
                      <span
                        className={`text-xs font-bold tracking-[0.3px] inline-block ${
                          item.decision === "diterima"
                            ? "text-[#166534]"
                            : item.decision === "revisi"
                            ? "text-[#854D0E]"
                            : "text-[#B42318]"
                        }`}
                      >
                        {item.decisionLabel}
                      </span>
                    </td>

                    {/* Pagu Usulan */}
                    <td className="px-5 py-4.5 align-middle">
                      <span className="font-bold text-[#043975] text-xs">
                        {item.budget}
                      </span>
                    </td>

                    {/* Tanggal Nilai */}
                    <td className="px-5 py-4.5 align-middle">
                      <span className="text-xs text-[#52647A]">{item.date}</span>
                    </td>

                    {/* Aksi Lihat Catatan */}
                    <td className="px-5 py-4.5 align-middle text-center">
                      <button
                        type="button"
                        onClick={() => bukaDetailCatatan(item)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-md border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#F4F6F9] transition-colors cursor-pointer"
                      >
                        Lihat Catatan
                      </button>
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
              Tidak Ada Riwayat yang Sesuai
            </h3>
            <p className="text-xs text-[#52647A] max-w-sm mx-auto mb-4">
              Tidak ditemukan arsip rekam jejak penilaian dengan kriteria filter yang Anda terapkan.
            </p>
            <button
              type="button"
              onClick={handleResetFilter}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Semua Filter
            </button>
          </div>
        )}
      </div>

      {/* Modal Detail Catatan Evaluasi Reviewer */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-lg w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#043975]">
                  Catatan Evaluasi Reviewer
                </h3>
                <p className="text-xs text-[#52647A] mt-0.5 line-clamp-2">
                  {selectedItem.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Status & Pagu Grid */}
            <div className="grid grid-cols-2 gap-3 bg-[#EAF3FA] p-3.5 rounded-lg border border-[#C9D3DF]">
              <div>
                <span className="text-[10px] font-bold text-[#043975] uppercase tracking-[0.5px] block mb-0.5">
                  Status Rekomendasi:
                </span>
                <span
                  className={`text-sm font-bold ${
                    selectedItem.decision === "diterima"
                      ? "text-[#166534]"
                      : selectedItem.decision === "revisi"
                      ? "text-[#854D0E]"
                      : "text-[#B42318]"
                  }`}
                >
                  {selectedItem.decisionLabel}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#043975] uppercase tracking-[0.5px] block mb-0.5">
                  Pagu Rekomendasi:
                </span>
                <span className="text-sm font-bold text-[#043975]">
                  {selectedItem.budget}
                </span>
              </div>
            </div>

            {/* Rekomendasi & Skor Pribadi Reviewer (Blind) */}
            <div>
              <span className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px] block mb-1">
                Rekomendasi &amp; Skor Anda:
              </span>
              <div className="bg-[#F8FAFD] border border-[#E4E9F0] rounded-lg p-3 text-xs text-[#172B43] leading-relaxed">
                {catatanDetail.loading
                  ? "Memuat penilaian Anda..."
                  : catatanDetail.rekomendasi
                  ? `${catatanDetail.rekomendasi}${catatanDetail.skor != null ? ` (Skor: ${catatanDetail.skor})` : ""}`
                  : "Belum ada skor/rekomendasi tercatat dari Anda."}
              </div>
            </div>

            {/* Catatan Evaluasi Reviewer */}
            <div>
              <span className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px] block mb-1">
                Catatan Evaluasi Anda:
              </span>
              <div className="bg-[#F8FAFD] border border-[#E4E9F0] rounded-lg p-3 text-xs text-[#172B43] leading-relaxed">
                {catatanDetail.loading
                  ? "Memuat catatan..."
                  : catatanDetail.catatan?.trim() || "(Tidak ada catatan tertulis)"}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#F4F6F9] transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
