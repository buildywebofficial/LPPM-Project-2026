"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Inbox, ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  type KaprodiAntreanItem,
} from "@/lib/data/kaprodi-antrean-data";

function tgl(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

export function AntreanVerifikasiView() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [antrean, setAntrean] = React.useState<KaprodiAntreanItem[]>([]);
  const [prodiNama, setProdiNama] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadTick, setReloadTick] = React.useState(0);

  // Data asli dari backend (dibatasi ke prodi Kaprodi sendiri)
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const [rMe, r] = await Promise.all([
          fetch("/api/auth/me", { credentials: "include" }),
          fetch("/api/proposal?per=100", { credentials: "include" }),
        ]);
        const [bMe, b] = await Promise.all([rMe.json().catch(() => null), r.json().catch(() => null)]);
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !Array.isArray(b.data?.proposals)) {
          setErrorMsg(b?.detail ?? `Gagal memuat antrean verifikasi (HTTP ${r.status}).`);
          return;
        }
        const myProdiId: string | null = bMe?.data?.user?.programStudi?.id ?? null;
        if (bMe?.data?.user?.programStudi?.nama) setProdiNama(String(bMe.data.user.programStudi.nama));

        const LABEL_STATUS: Record<string, string> = {
          MENUNGGU_VERIFIKASI_KAPRODI: "Menunggu Verifikasi",
          MENUNGGU_REVIEW: "Dalam Penilaian Reviewer",
          PERLU_REVISI: "Perlu Revisi Pengusul",
          PERLU_KEPUTUSAN: "Menunggu Pleno",
          MENUNGGU_SK_ST: "Siap Penerbitan SK/ST",
          LOLOS: "Lolos Didanai",
          SELESAI: "Selesai",
        };
        const LABEL_SKEMA: Record<string, string> = {
          PENELITIAN: "Penelitian",
          PENGABDIAN: "Pengabdian",
          KKN: "KKN",
        };
        setAntrean(
          b.data.proposals
            .filter((p: { status?: string; programStudiId?: string; programStudi?: { id?: string } }) => {
              if (p.status === "DRAFT" || p.status === "MENUNGGU_VERIFIKASI_ADMIN") return false;
              if (myProdiId && p.programStudiId && p.programStudiId !== myProdiId && p.programStudi?.id !== myProdiId) {
                return false;
              }
              return true;
            })
            .map((p: {
          id: string; jenis?: string; judul?: string; anggaran?: number | null;
          status?: string; createdAt?: string;
          dosen?: { nama?: string };
        }) => {
          const menunggu = p.status === "MENUNGGU_VERIFIKASI_KAPRODI";
          const revisi = p.status === "PERLU_REVISI";
          const kategori = p.jenis === "PENGABDIAN" ? "Pengabdian" : p.jenis === "KKN" ? "KKN" : "Penelitian";
          const ang = p.anggaran ? Number(p.anggaran) : 0;
          return {
            id: p.id,
            code: p.id.slice(0, 8).toUpperCase(),
            academicYear: "",
            title: p.judul ?? "",
            scheme: LABEL_SKEMA[p.jenis ?? ""] ?? p.jenis ?? "Penelitian",
            category: kategori as KaprodiAntreanItem["category"],
            budget: ang > 0 ? `Rp ${ang.toLocaleString("id-ID")}` : "—",
            author: p.dosen?.nama ?? "—",
            entryDate: tgl(p.createdAt),
            deadlineDate: "",
            status: menunggu ? "menunggu" as const : "proses" as const,
            statusText: LABEL_STATUS[p.status ?? ""] ?? (p.status ?? "Dalam Proses").replaceAll("_", " "),
            statusVariant: menunggu ? "warning" as const : revisi ? "danger" as const : "success" as const,
          };
        }));
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  const filteredProposals = React.useMemo(() => {
    return antrean.filter((item) => {
      const matchSearch =
        searchQuery === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.author.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      const matchStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchSearch && matchCategory && matchStatus;
    });
  }, [antrean, searchQuery, categoryFilter, statusFilter]);

  return (
    <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[1360px] mx-auto w-full">
      {/* Page Heading */}
      <div>
        <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
          Antrean Verifikasi Proposal
        </h1>
        <p className="text-[13px] text-[#52647A] mt-1">
          Daftar usulan proposal dosen{prodiNama ? ` Program Studi ${prodiNama}` : ""} yang siap
          diverifikasi kesesuaian keilmuannya.
        </p>
      </div>

      {/* Toolbar Filter & Pencarian */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          {/* Live Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52647A]" />
            <input
              type="text"
              aria-label="Cari judul proposal, pengusul, atau kode usulan"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul proposal, pengusul, atau kode usulan..."
              className="w-full pl-10 pr-4 py-2 text-[13px] bg-white border border-[#C9D3DF] rounded-lg outline-none focus:border-[#0384D6] transition-colors"
            />
          </div>

          {/* Filter Skema */}
          <select
            aria-label="Filter Skema Proposal"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-[12px] font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-lg px-3 py-2 outline-none focus:border-[#0384D6] cursor-pointer"
          >
            <option value="all">Semua Skema</option>
            <option value="Penelitian">Penelitian</option>
            <option value="Pengabdian">Pengabdian Masyarakat</option>
            <option value="KKN">KKN</option>
          </select>

          {/* Filter Status */}
          <select
            aria-label="Filter Status Verifikasi"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-[12px] font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-lg px-3 py-2 outline-none focus:border-[#0384D6] cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="menunggu">Menunggu Verifikasi</option>
            <option value="proses">Sedang Diproses</option>
          </select>
        </div>

        {/* Counter */}
        <div className="text-[12px] text-[#52647A] self-end md:self-center shrink-0">
          Menampilkan <strong>{filteredProposals.length}</strong> usulan
        </div>
      </div>

      {/* Tabel Antrean Verifikasi */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#C9D3DF] bg-[#F4F6F9] text-[11px] font-bold text-[#043975] uppercase tracking-wider">
                <th className="py-3 px-4 w-[14%]">Kode Usulan</th>
                <th className="py-3 px-4 w-[40%]">Judul Proposal & Skema</th>
                <th className="py-3 px-4 w-[16%]">Pengusul</th>
                <th className="py-3 px-4 w-[12%]">Tanggal Masuk</th>
                <th className="py-3 px-4 w-[14%]">Status</th>
                <th className="py-3 px-4 text-right w-[14%]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[#52647A]">
                    Memuat antrean verifikasi...
                  </td>
                </tr>
              ) : errorMsg ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs">
                    <div className="text-[#B42318] font-semibold mb-2">{errorMsg}</div>
                    <button
                      type="button"
                      onClick={() => setReloadTick((t) => t + 1)}
                      className="px-3 py-1.5 bg-white border border-[#C9D3DF] text-[#043975] font-semibold rounded-md hover:bg-[#EAF3FA] cursor-pointer"
                    >
                      Coba Lagi
                    </button>
                  </td>
                </tr>
              ) : filteredProposals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Inbox className="w-10 h-10 text-[#64748B]" />
                      <h3 className="text-[15px] font-bold text-[#043975]">
                        {antrean.length === 0 ? "Belum Ada Antrean Verifikasi" : "Tidak Ada Usulan yang Sesuai"}
                      </h3>
                      <p className="text-[12px] text-[#52647A] max-w-sm">
                        {antrean.length === 0
                          ? "Saat ini tidak ada proposal yang masuk ke tahap verifikasi Kaprodi."
                          : "Coba ubah kata kunci pencarian atau sesuaikan opsi filter skema dan status."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProposals.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F8FAFD] transition-colors"
                  >
                    <td className="py-4 px-4 align-top">
                      <strong className="text-[#043975] block font-bold">
                        {item.code}
                      </strong>
                      <span className="text-[11px] text-[#52647A] mt-0.5 block">
                        {item.academicYear}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-top">
                      <div className="font-semibold text-[#043975] leading-snug">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#52647A] mt-1">
                        Skema:{" "}
                        <strong className="text-[#172B43]">{item.scheme}</strong>{" "}
                        · Pagu{" "}
                        <strong className="text-[#166534]">{item.budget}</strong>
                      </div>
                    </td>

                    <td className="py-4 px-4 align-top">
                      <span className="font-semibold text-[#172B43] text-[12px]">
                        {item.author}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-top text-[12px] text-[#52647A]">
                      {item.entryDate}
                    </td>

                    <td className="py-4 px-4 align-top">
                      <StatusBadge variant={item.statusVariant}>
                        {item.statusText}
                      </StatusBadge>
                      {item.deadlineDate && (
                        <span className="text-[11px] text-[#52647A] block mt-1">
                          Batas: {item.deadlineDate}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 align-top text-right">
                      {item.status === "menunggu" ? (
                        <Link
                          href={`/kaprodi/verifikasi/${item.id}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap"
                        >
                          <span>Verifikasi Usulan</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold whitespace-nowrap">
                          Sudah Diproses
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

