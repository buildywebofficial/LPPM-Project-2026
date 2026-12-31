"use client";

import * as React from "react";
import { Search, RotateCcw, FilterX, X } from "lucide-react";
import {
  type ReviewerHistoryItem,
} from "@/lib/data/reviewer-riwayat-data";

const LABEL_JENIS: Record<string, string> = {
  PENELITIAN: "Penelitian",
  PENGABDIAN: "Pengabdian",
  KKN: "KKN",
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
  const [items, setItems] = React.useState<ReviewerHistoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  // Riwayat review milik reviewer yang login (endpoint backend sudah difilter
  // hanya proposal yang menjadi tugas reviewer).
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
          setErrorMsg(b?.detail || `Gagal memuat riwayat penilaian (status ${r.status}).`);
          return;
        }
        const rows: ReviewerHistoryItem[] = [];
        for (const p of b.data.proposals as Array<Record<string, any>>) {
          const myRev = Array.isArray(p.reviews) ? p.reviews[0] : null;
          if (!myRev || !myRev.rekomendasi) continue; // hanya proposal yang sudah dinilai reviewer ini
          const decision: ReviewerHistoryItem["decision"] =
            myRev.rekomendasi === "TERIMA" ? "diterima" : "revisi";
          const ang = p.anggaran && Number(p.anggaran) > 0 ? `Rp${Number(p.anggaran).toLocaleString("id-ID")}` : "—";
          const tglNilai = myRev.updatedAt ?? myRev.createdAt ?? p.updatedAt ?? p.createdAt ?? "";
          rows.push({
            id: p.id,
            code: String(p.id).slice(0, 8).toUpperCase(),
            year: String(tglNilai).slice(0, 4) || "—",
            scheme: LABEL_JENIS[p.jenis ?? "PENELITIAN"] ?? "Penelitian",
            schemeCode: "PTU",
            title: p.judul ?? "",
            author: p.dosen?.nama ?? p.pengusulNama ?? "—",
            prodi: p.programStudi?.nama ?? "—",
            decision,
            decisionLabel: LABEL_KEPUTUSAN[decision],
            budget: ang,
            date: tglPendek(tglNilai),
            strengths: "",
            notes: myRev.catatan || "(Tidak ada catatan evaluasi tertulis)",
          });
        }
        setItems(rows);
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server saat memuat riwayat.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadKey]);

  const yearOptions = React.useMemo(() => {
    const years = Array.from(new Set(items.map((i) => i.year).filter((y) => /^\d{4}$/.test(y))));
    return years.sort((a, b) => Number(b) - Number(a));
  }, [items]);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [yearFilter, setYearFilter] = React.useState("all");
  const [schemeFilter, setSchemeFilter] = React.useState("all");
  const [decisionFilter, setDecisionFilter] = React.useState("all");
  const [selectedItem, setSelectedItem] =
    React.useState<ReviewerHistoryItem | null>(null);

  React.useEffect(() => {
    if (!selectedItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedItem]);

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

      // Filter by scheme (aligned to unified Indonesian scheme labels)
      if (schemeFilter !== "all" && item.scheme !== schemeFilter) {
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
                placeholder="Cari judul, dosen, kode..."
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
                <option key={y} value={y}>Tahun {y}</option>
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
              <option value="Penelitian">Penelitian</option>
              <option value="Pengabdian">Pengabdian</option>
              <option value="KKN">KKN</option>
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
                  className="text-[11px] text-[#026AA7] hover:underline flex items-center gap-1 font-medium cursor-pointer"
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
              <option value="diterima">Diterima</option>
              <option value="revisi">Perlu Revisi</option>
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
        {loading ? (
          <div className="py-12 px-4 text-center text-sm text-[#52647A]">
            Memuat riwayat penilaian...
          </div>
        ) : errorMsg ? (
          <div className="py-12 px-4 text-center">
            <h3 className="text-sm font-bold text-[#B42318] mb-1">Gagal Memuat Data</h3>
            <p className="text-xs text-[#52647A] max-w-sm mx-auto mb-4">{errorMsg}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Coba Lagi
            </button>
          </div>
        ) : filteredItems.length > 0 ? (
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
                        {item.scheme} · {item.year}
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
                        onClick={() => setSelectedItem(item)}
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
              {items.length === 0
                ? "Belum Ada Riwayat Penilaian"
                : "Tidak Ada Riwayat yang Sesuai"}
            </h3>
            <p className="text-xs text-[#52647A] max-w-sm mx-auto mb-4">
              {items.length === 0
                ? "Proposal yang telah selesai Anda nilai akan tercatat otomatis di halaman ini."
                : "Tidak ditemukan arsip rekam jejak penilaian dengan kriteria filter yang Anda terapkan."}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilter}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Semua Filter
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal Detail Catatan Evaluasi Reviewer */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="catatan-reviewer-title"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-lg w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="catatan-reviewer-title" className="text-lg font-bold text-[#043975]">
                  Catatan Evaluasi Reviewer
                </h3>
                <p className="text-xs text-[#52647A] mt-0.5 line-clamp-2">
                  {selectedItem.title}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setSelectedItem(null)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Status & Pagu Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#EAF3FA] p-3.5 rounded-lg border border-[#C9D3DF]">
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

            {/* Catatan Evaluasi Reviewer */}
            <div>
              <span className="text-[11px] font-bold text-[#043975] uppercase tracking-[0.5px] block mb-1">
                Catatan Evaluasi Reviewer:
              </span>
              <div className="bg-[#F8FAFD] border border-[#E4E9F0] rounded-lg p-3 text-xs text-[#172B43] leading-relaxed whitespace-pre-wrap">
                {selectedItem.notes}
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
