"use client";

import * as React from "react";
import Link from "next/link";
import { Search, RotateCcw } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  type DosenProposal,
} from "@/lib/data/dosen-proposal-data";

// Peta status backend (stateMachine) ke tampilan UI.
const PETA_STATUS: Record<string, {
  statusKey: DosenProposal["statusKey"];
  statusText: string;
  statusVariant: DosenProposal["statusVariant"];
  actionText: string;
}> = {
  DRAFT: { statusKey: "draft", statusText: "DRAFT", statusVariant: "neutral", actionText: "Lihat Detail" },
  MENUNGGU_VERIFIKASI_KAPRODI: { statusKey: "review", statusText: "MENUNGGU VERIFIKASI KAPRODI", statusVariant: "info", actionText: "Lihat Detail" },
  MENUNGGU_VERIFIKASI_ADMIN: { statusKey: "review", statusText: "MENUNGGU VERIFIKASI ADMIN", statusVariant: "info", actionText: "Lihat Detail" },
  MENUNGGU_REVIEW: { statusKey: "review", statusText: "MENUNGGU REVIEW", statusVariant: "info", actionText: "Lihat Detail" },
  PERLU_KEPUTUSAN: { statusKey: "review", statusText: "PERLU KEPUTUSAN", statusVariant: "info", actionText: "Lihat Detail" },
  PERLU_REVISI: { statusKey: "revisi", statusText: "PERLU REVISI", statusVariant: "warning", actionText: "Revisi Proposal" },
  LOLOS: { statusKey: "didanai", statusText: "LOLOS", statusVariant: "success", actionText: "Lihat Detail" },
  SELESAI: { statusKey: "didanai", statusText: "SELESAI", statusVariant: "success", actionText: "Lihat Detail" },
  MENUNGGU_SK_ST: { statusKey: "review", statusText: "MENUNGGU SK/ST", statusVariant: "info", actionText: "Lihat Detail" },
  DITOLAK: { statusKey: "draft", statusText: "DITOLAK", statusVariant: "neutral", actionText: "Lihat Detail" },
};

function petakanProposal(p: {
  id: string; jenis?: string | null; judul?: string | null; anggaran?: number | null;
  status?: string | null; createdAt?: string | null;
}): DosenProposal {
  const jenis = p.jenis || "PENELITIAN";
  const kategori = jenis === "PENGABDIAN" ? "Pengabdian" : jenis === "KKN" ? "KKN" : "Penelitian";
  const skema = kategori === "Penelitian" ? "Penelitian" : kategori;
  const tgl = p.createdAt ? new Date(p.createdAt) : null;
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const tanggal = tgl ? `${tgl.getDate()} ${bulan[tgl.getMonth()]} ${tgl.getFullYear()}` : "";
  const st = PETA_STATUS[p.status || "DRAFT"] || PETA_STATUS.DRAFT;
  const pagu = typeof p.anggaran === "number"
    ? ` · Pagu Rp ${p.anggaran.toLocaleString("id-ID")}`
    : "";
  const isDraft = (p.status || "DRAFT") === "DRAFT";
  return {
    id: p.id,
    code: p.id.slice(0, 8).toUpperCase(),
    academicYear: "",
    title: p.judul || "",
    scheme: skema,
    infoSub: `Skema: ${skema}${pagu}`,
    submitDate: tanggal,
    category: kategori,
    statusKey: st.statusKey,
    statusText: st.statusText,
    statusSub: tanggal ? `${isDraft ? "Dibuat" : "Diajukan"} ${tanggal}` : "",
    statusVariant: st.statusVariant,
    actionText: st.actionText,
    actionHref: `/dosen/proposal/${p.id}`,
  };
}

export default function DosenProposalPage() {
  const [propList, setPropList] = React.useState<DosenProposal[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadTick, setReloadTick] = React.useState(0);

  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const res = await fetch("/api/proposal?per=50", { credentials: "include" });
        const body = await res.json().catch(() => null);
        if (batal) return;
        if (!res.ok || body?.status !== "success" || !Array.isArray(body.data?.proposals)) {
          setErrorMsg(body?.detail ?? `Gagal memuat daftar usulan (HTTP ${res.status}).`);
          return;
        }
        setPropList(body.data.proposals.map(petakanProposal));
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("all");
  const [selectedStatus, setSelectedStatus] = React.useState("all");


  const filteredProposals = React.useMemo(() => {
    return propList.filter((prop) => {
      // Filter Kategori
      if (selectedCategory !== "all" && prop.category !== selectedCategory) {
        return false;
      }

      // Filter Status
      if (selectedStatus !== "all" && prop.statusKey !== selectedStatus) {
        return false;
      }

      // Filter Kata Kunci Pencarian (Kode atau Judul)
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        const matchCode = prop.code.toLowerCase().includes(query);
        const matchTitle = prop.title.toLowerCase().includes(query);
        const matchScheme = prop.scheme.toLowerCase().includes(query);
        if (!matchCode && !matchTitle && !matchScheme) {
          return false;
        }
      }

      return true;
    });
  }, [propList, searchQuery, selectedCategory, selectedStatus]);

  const hasActiveFilter =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedStatus !== "all";

  const handleResetFilter = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedStatus("all");
  };

  return (
    <div className="flex flex-col gap-6 pb-12 font-montserrat">
      {/* Header Halaman */}
      <div>
        <h1 className="text-[24px] font-bold text-[#043975] mb-1 tracking-tight">
          Daftar Usulan Penelitian & Pengabdian
        </h1>
        <p className="text-[13px] text-[#52647A] leading-relaxed">
          Pantau seluruh riwayat pengajuan proposal hibah Anda, status verifikasi
          keilmuan kaprodi, dan hasil penilaian reviewer.
        </p>
      </div>

      {/* Toolbar Filter & Pencarian */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-wrap bg-white p-4 border border-[#C9D3DF] rounded-2xl shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Input Pencarian */}
          <div className="relative min-w-[280px] sm:min-w-[340px]">
            <Search className="w-4 h-4 text-[#52647A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul proposal atau kode usulan..."
              className="w-full text-[13px] pl-10 pr-4 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] placeholder:text-[#64748B] focus:outline-none focus:border-[#026AA7] transition-colors"
              aria-label="Cari Proposal"
            />
          </div>

          {/* Filter Kategori */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-[12px] font-semibold px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6] cursor-pointer"
            aria-label="Filter Kategori"
          >
            <option value="all">Semua Kategori</option>
            <option value="Penelitian">Penelitian</option>
            <option value="Pengabdian">Pengabdian Masyarakat</option>
            <option value="KKN">KKN (Kuliah Kerja Nyata)</option>
          </select>

          {/* Filter Status */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-[12px] font-semibold px-3 py-2 border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:outline-none focus:border-[#0384D6] cursor-pointer"
            aria-label="Filter Status"
          >
            <option value="all">Semua Status</option>
            <option value="revisi">Perlu Revisi</option>
            <option value="review">Sedang Review</option>
            <option value="didanai">Didanai & Aktif</option>
            <option value="draft">Draf</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilter}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold text-[#52647A] hover:text-[#043975] hover:bg-[#F4F6F9] rounded-lg border border-[#C9D3DF] transition-colors cursor-pointer"
              title="Reset semua filter"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Counter Indikator */}
        <div className="text-[12px] text-[#52647A]">
          Menampilkan{" "}
          <strong className="text-[#043975] font-bold">
            {filteredProposals.length}
          </strong>{" "}
          usulan
        </div>
      </div>

      {/* Tabel Katalog Proposal */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-14 px-6 text-center text-xs text-[#52647A]">
            Memuat daftar usulan proposal...
          </div>
        ) : errorMsg ? (
          <div className="py-14 px-6 text-center text-xs">
            <div className="text-[#B42318] font-semibold mb-2">{errorMsg}</div>
            <button
              type="button"
              onClick={() => setReloadTick((t) => t + 1)}
              className="px-3.5 py-1.5 bg-white border border-[#C9D3DF] text-[#043975] font-semibold rounded-lg hover:bg-[#EAF3FA] cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        ) : filteredProposals.length > 0 ? (
          <div className="w-full overflow-x-auto">
            <table
              className="w-full border-collapse text-left text-sm font-montserrat"
              aria-label="Tabel Seluruh Usulan Proposal Dosen"
            >
              <thead>
                <tr className="bg-[#EAF3FA] border-b-2 border-[#C9D3DF]">
                  <th
                    scope="col"
                    className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] w-[15%]"
                  >
                    Kode Usulan
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] w-[42%]"
                  >
                    Judul Proposal & Skema
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] w-[13%]"
                  >
                    Tanggal Submit
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] w-[16%]"
                  >
                    Status Siklus
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] text-right w-[14%]"
                  >
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0]">
                {filteredProposals.map((prop) => (
                  <tr
                    key={prop.id}
                    className="hover:bg-[#F8FAFD] transition-colors group"
                  >
                    {/* Kode Usulan */}
                    <td className="py-4 px-6 align-middle">
                      <strong className="text-[#043975] text-[13px] block">
                        {prop.code}
                      </strong>
                      <span className="text-[12px] text-[#52647A] block mt-0.5">
                        {prop.academicYear}
                      </span>
                    </td>

                    {/* Judul & Skema */}
                    <td className="py-4 px-6 align-middle">
                      <span className="font-semibold text-[#043975] text-[13px] leading-snug block">
                        {prop.title}
                      </span>
                      <span className="text-[11px] text-[#52647A] block mt-1">
                        {prop.infoSub}
                      </span>
                    </td>

                    {/* Tanggal Submit */}
                    <td className="py-4 px-6 align-middle text-[13px] text-[#172B43] font-medium whitespace-nowrap">
                      {prop.submitDate}
                    </td>

                    {/* Status Siklus */}
                    <td className="py-4 px-6 align-middle">
                      <StatusBadge variant={prop.statusVariant}>
                        {prop.statusText}
                      </StatusBadge>
                      <span className="text-[12px] text-[#52647A] block mt-0.5 font-medium">
                        {prop.statusSub}
                      </span>
                    </td>

                    {/* Aksi */}
                    <td className="py-4 px-6 align-middle text-right">
                      <Link
                        href={prop.actionHref}
                        className="inline-flex items-center px-3.5 py-1.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow-2xs"
                      >
                        {prop.actionText}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty State */
          <div className="py-14 px-6 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-[#EAF3FA] flex items-center justify-center text-[#043975] mb-3">
              <Search className="w-6 h-6 text-[#52647A]" />
            </div>
            <h3 className="text-[15px] font-bold text-[#043975] mb-1">
              {propList.length === 0 ? "Belum Ada Usulan Proposal" : "Tidak Ada Usulan yang Sesuai"}
            </h3>
            <p className="text-[12px] text-[#52647A] max-w-sm mb-4">
              Coba ubah kata kunci pencarian atau sesuaikan opsi filter kategori
              dan status usulan.
            </p>
            <button
              type="button"
              onClick={handleResetFilter}
              className="px-4 py-2 bg-[#043975] text-white text-xs font-semibold rounded-lg hover:bg-[#032B59] transition-colors cursor-pointer"
            >
              Tampilkan Semua Usulan
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

