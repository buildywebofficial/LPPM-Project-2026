"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, ArrowRight, X, FileText, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import {
  KaprodiRiwayatItem,
} from "@/lib/data/kaprodi-riwayat-data";

function tgl(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

const PETA_KEPUTUSAN: Record<string, { decision: "approved" | "revised" | "rejected"; label: string }> = {
  MENUNGGU_VERIFIKASI_ADMIN: { decision: "approved", label: "Disetujui Kaprodi" },
  MENUNGGU_REVIEW: { decision: "approved", label: "Disetujui" },
  PERLU_KEPUTUSAN: { decision: "approved", label: "Disetujui" },
  MENUNGGU_SK_ST: { decision: "approved", label: "Disetujui" },
  LOLOS: { decision: "approved", label: "Disetujui" },
  SELESAI: { decision: "approved", label: "Disetujui" },
  DITERIMA_KAPRODI: { decision: "approved", label: "Disetujui" },
  PERLU_REVISI: { decision: "revised", label: "Perlu Revisi" },
  DITOLAK: { decision: "rejected", label: "Ditolak" },
};

export function RiwayatVerifikasiView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [decisionFilter, setDecisionFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [selectedNote, setSelectedNote] = useState<KaprodiRiwayatItem | null>(
    null
  );
  const [items, setItems] = useState<KaprodiRiwayatItem[]>([]);

  // Data asli dari backend (hanya proposal yang sudah diputuskan)
  useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100");
        const b = await r.json();
        if (batal || b?.status !== "success" || !Array.isArray(b.data?.proposals)) return;
        const hasil: KaprodiRiwayatItem[] = [];
        for (const p of b.data.proposals as Array<{
          id: string; jenis?: string; judul?: string; status?: string;
          updatedAt?: string; dosen?: { nama?: string };
        }>) {
          const putusan = PETA_KEPUTUSAN[p.status ?? ""];
          if (!putusan) continue; // belum diputuskan = bukan riwayat
          const t = p.updatedAt ? new Date(p.updatedAt) : null;
          hasil.push({
            id: p.id,
            code: p.id.slice(0, 8).toUpperCase(),
            scheme: p.jenis ?? "PENELITIAN",
            title: p.judul ?? "",
            author: p.dosen?.nama ?? "—",
            decisionDate: tgl(p.updatedAt),
            decision: putusan.decision,
            decisionLabel: putusan.label,
            decisionSub: p.status ?? "",
            academicYear: "",
            yearCode: t ? `${t.getFullYear()}/${t.getFullYear() + 1}` : "—",
            note: "",
          });
        }
        setItems(hasil);
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.code.toLowerCase().includes(searchTerm.toLowerCase());

      const matchDecision =
        decisionFilter === "all" || item.decision === decisionFilter;

      const matchYear =
        yearFilter === "all" || item.yearCode === yearFilter;

      return matchSearch && matchDecision && matchYear;
    });
  }, [items, searchTerm, decisionFilter, yearFilter]);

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
            <span className="text-[#043975]">Riwayat Verifikasi</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#043975]">
            Riwayat Verifikasi Proposal
          </h1>
          <p className="text-xs sm:text-sm text-[#52647A] mt-1">
            Rekapitulasi keputusan verifikasi kesesuaian keilmuan usulan dosen Teknik Informatika beserta catatan evaluasi akademik.
          </p>
        </div>

        <Link
          href="/kaprodi/antrean"
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors w-fit shadow-xs"
        >
          <span>Buka Antrean Verifikasi</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Toolbar Filter & Pencarian */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari judul proposal atau pengusul..."
              className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-white border border-[#C9D3DF] rounded-md text-[#172B43] placeholder-[#64748B] focus:border-[#0384D6] focus:ring-1 focus:ring-[#0384D6] outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={decisionFilter}
              onChange={(e) => setDecisionFilter(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#C9D3DF] rounded-md text-[#172B43] focus:border-[#0384D6] outline-none cursor-pointer"
            >
              <option value="all">Semua Keputusan</option>
              <option value="approved">Disetujui</option>
              <option value="revised">Minta Revisi</option>
              <option value="rejected">Ditolak</option>
            </select>

            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#C9D3DF] rounded-md text-[#172B43] focus:border-[#0384D6] outline-none cursor-pointer"
            >
              <option value="all">Semua Tahun</option>
              <option value="2026">T.A. 2025/2026</option>
              <option value="2025">T.A. 2024/2025</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-[#52647A] font-medium self-end sm:self-center">
          Menampilkan <strong className="text-[#172B43]">{filteredItems.length}</strong> keputusan
        </div>
      </div>

      {/* Tabel Riwayat */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#EAF3FA] border-b-2 border-[#C9D3DF] text-[#043975] uppercase text-[11px] font-bold tracking-wider">
                <th scope="col" className="py-3 px-4 sm:px-6 w-[15%]">
                  Kode Usulan
                </th>
                <th scope="col" className="py-3 px-4 sm:px-6 w-[36%]">
                  Judul Proposal & Pengusul
                </th>
                <th scope="col" className="py-3 px-4 sm:px-6 w-[13%]">
                  Tanggal Keputusan
                </th>
                <th scope="col" className="py-3 px-4 sm:px-6 w-[16%]">
                  Keputusan
                </th>
                <th scope="col" className="py-3 px-4 sm:px-6 w-[10%]">
                  Tahun Anggaran
                </th>
                <th scope="col" className="py-3 px-4 sm:px-6 w-[10%] text-right">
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
                  <td className="py-4 px-4 sm:px-6 align-top">
                    <span className="font-bold text-[#043975] block">
                      {item.code}
                    </span>
                    <span className="text-xs text-[#52647A]">
                      {item.scheme}
                    </span>
                  </td>

                  <td className="py-4 px-4 sm:px-6 align-top">
                    <span className="font-semibold text-[#043975] block leading-snug">
                      {item.title}
                    </span>
                    <span className="text-xs text-[#52647A] mt-0.5 block">
                      {item.author}
                    </span>
                  </td>

                  <td className="py-4 px-4 sm:px-6 align-top text-[#172B43] font-medium whitespace-nowrap">
                    {item.decisionDate}
                  </td>

                  <td className="py-4 px-4 sm:px-6 align-top">
                    {item.decision === "approved" && (
                      <span className="text-xs font-bold text-[#166534] tracking-wide block">
                        {item.decisionLabel}
                      </span>
                    )}
                    {item.decision === "revised" && (
                      <span className="text-xs font-bold text-[#854D0E] tracking-wide block">
                        {item.decisionLabel}
                      </span>
                    )}
                    {item.decision === "rejected" && (
                      <span className="text-xs font-bold text-[#B42318] tracking-wide block">
                        {item.decisionLabel}
                      </span>
                    )}
                    <span className="text-xs text-[#52647A] block mt-0.5">
                      {item.decisionSub}
                    </span>
                  </td>

                  <td className="py-4 px-4 sm:px-6 align-top text-[#52647A] whitespace-nowrap">
                    {item.academicYear}
                  </td>

                  <td className="py-4 px-4 sm:px-6 align-top text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedNote(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#043975] text-[#043975] bg-white hover:bg-[#EAF3FA] transition-colors shadow-2xs whitespace-nowrap"
                    >
                      Buka Catatan
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 && (
          <div className="py-12 px-4 text-center">
            <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-[#EAF3FA] text-[#043975] flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#043975] mb-1">
              Tidak Ada Riwayat yang Sesuai
            </h3>
            <p className="text-xs text-[#52647A]">
              Coba ubah kata kunci pencarian atau sesuaikan opsi filter keputusan dan tahun.
            </p>
          </div>
        )}
      </div>

      {/* Modal Catatan Keputusan */}
      {selectedNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#043975]/45 backdrop-blur-xs">
          <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-lg w-full max-w-lg p-6 space-y-4 animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-[#E4E9F0]">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-[#043975]">
                  Catatan Keputusan Verifikasi
                </h3>
                <span className="text-xs font-semibold text-[#0384D6]">
                  {selectedNote.code} · {selectedNote.author}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#52647A] leading-relaxed">
              Catatan resmi Kaprodi yang terekam pada arsip usulan dan dapat dilihat dosen pengusul:
            </p>

            <div className="p-4 bg-[#EAF3FA] border border-[#C9D3DF] rounded-md text-sm text-[#172B43] leading-relaxed">
              &ldquo;{selectedNote.note}&rdquo;
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-xs"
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
