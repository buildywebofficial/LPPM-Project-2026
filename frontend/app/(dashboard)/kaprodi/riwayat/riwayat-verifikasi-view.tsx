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
  MENUNGGU_REVIEW: { decision: "approved", label: "Disetujui Kaprodi" },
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
  const [prodiNama, setProdiNama] = useState<string>("");
  const [noteLoading, setNoteLoading] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!selectedNote) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedNote(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedNote]);

  // Data asli dari backend (hanya proposal prodi sendiri yang sudah diputuskan)
  useEffect(() => {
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
          setErrorMsg(b?.detail ?? `Gagal memuat riwayat verifikasi (HTTP ${r.status}).`);
          return;
        }
        const myProdiId: string | null = bMe?.data?.user?.programStudi?.id ?? null;
        if (bMe?.data?.user?.programStudi?.nama) setProdiNama(String(bMe.data.user.programStudi.nama));

        const LABEL_SKEMA: Record<string, string> = {
          PENELITIAN: "Penelitian",
          PENGABDIAN: "Pengabdian",
          KKN: "KKN",
        };
        const LABEL_STATUS: Record<string, string> = {
          MENUNGGU_REVIEW: "Dalam Penilaian Reviewer",
          PERLU_KEPUTUSAN: "Menunggu Pleno",
          MENUNGGU_SK_ST: "Siap Penerbitan SK/ST",
          LOLOS: "Lolos Didanai",
          SELESAI: "Selesai",
          PERLU_REVISI: "Perlu Revisi",
          DITOLAK: "Ditolak",
        };
        const hasil: KaprodiRiwayatItem[] = [];
        for (const p of b.data.proposals as Array<{
          id: string; jenis?: string; judul?: string; status?: string;
          updatedAt?: string; dosen?: { nama?: string };
          programStudiId?: string; programStudi?: { id?: string };
        }>) {
          if (myProdiId && p.programStudiId && p.programStudiId !== myProdiId && p.programStudi?.id !== myProdiId) {
            continue;
          }
          const putusan = PETA_KEPUTUSAN[p.status ?? ""];
          if (!putusan) continue; // belum diputuskan = bukan riwayat
          const t = p.updatedAt ? new Date(p.updatedAt) : null;
          const yr = t ? String(t.getFullYear()) : "";
          hasil.push({
            id: p.id,
            code: p.id.slice(0, 8).toUpperCase(),
            scheme: LABEL_SKEMA[p.jenis ?? ""] ?? p.jenis ?? "Penelitian",
            title: p.judul ?? "",
            author: p.dosen?.nama ?? "—",
            decisionDate: tgl(p.updatedAt),
            decision: putusan.decision,
            decisionLabel: putusan.label,
            decisionSub: LABEL_STATUS[p.status ?? ""] ?? (p.status ?? "").replaceAll("_", " "),
            academicYear: yr,
            yearCode: yr,
            note: "",
          });
        }
        setItems(hasil);
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  const yearOptions = useMemo(() => {
    return [...new Set(items.map((i) => i.yearCode).filter(Boolean))].sort((a, b) => b.localeCompare(a));
  }, [items]);

  const handleOpenNote = async (item: KaprodiRiwayatItem) => {
    setSelectedNote(item);
    setNoteLoading(true);
    setNoteError(null);
    try {
      const r = await fetch(`/api/proposal/${item.id}/verifikasi`, { credentials: "include" });
      const b = await r.json().catch(() => null);
      if (!r.ok || b?.status !== "success") {
        setNoteError(b?.detail ?? `Gagal memuat catatan verifikasi (HTTP ${r.status}).`);
        return;
      }
      const riwayat = Array.isArray(b.data?.riwayat) ? b.data.riwayat : [];
      const kaprodiLogs = riwayat.filter((v: { tahap?: string }) => v.tahap === "KAPRODI");
      const picked = kaprodiLogs.length > 0 ? kaprodiLogs[kaprodiLogs.length - 1] : riwayat[riwayat.length - 1];
      const teks = picked?.catatan?.trim() || "";
      setSelectedNote((prev) => (prev && prev.id === item.id ? { ...prev, note: teks } : prev));
    } catch {
      setNoteError("Tidak dapat terhubung ke server LPPM.");
    } finally {
      setNoteLoading(false);
    }
  };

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
            Rekapitulasi keputusan verifikasi kesesuaian keilmuan usulan dosen{prodiNama ? ` ${prodiNama}` : ""} beserta catatan evaluasi akademik.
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
              aria-label="Cari judul proposal atau pengusul"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari judul proposal atau pengusul..."
              className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-white border border-[#C9D3DF] rounded-md text-[#172B43] placeholder-[#64748B] focus:border-[#026AA7] focus:ring-1 focus:ring-[#026AA7] outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter Keputusan Verifikasi"
              value={decisionFilter}
              onChange={(e) => setDecisionFilter(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#C9D3DF] rounded-md text-[#172B43] focus:border-[#026AA7] outline-none cursor-pointer"
            >
              <option value="all">Semua Keputusan</option>
              <option value="approved">Disetujui</option>
              <option value="revised">Minta Revisi</option>
            </select>

            <select
              aria-label="Filter Tahun Verifikasi"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#C9D3DF] rounded-md text-[#172B43] focus:border-[#026AA7] outline-none cursor-pointer"
            >
              <option value="all">Semua Tahun</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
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
                      onClick={() => handleOpenNote(item)}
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

        {/* Loading / Error / Empty State */}
        {loading ? (
          <div className="py-12 px-4 text-center text-xs text-[#52647A]">
            Memuat riwayat verifikasi...
          </div>
        ) : errorMsg ? (
          <div className="py-12 px-4 text-center text-xs">
            <div className="text-[#B42318] font-semibold mb-2">{errorMsg}</div>
            <button
              type="button"
              onClick={() => setReloadTick((t) => t + 1)}
              className="px-3 py-1.5 bg-white border border-[#C9D3DF] text-[#043975] font-semibold rounded-md hover:bg-[#EAF3FA] cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-[#EAF3FA] text-[#043975] flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#043975] mb-1">
              {items.length === 0 ? "Belum Ada Riwayat Verifikasi" : "Tidak Ada Riwayat yang Sesuai"}
            </h3>
            <p className="text-xs text-[#52647A]">
              {items.length === 0
                ? "Belum ada usulan yang selesai diverifikasi."
                : "Coba ubah kata kunci pencarian atau sesuaikan opsi filter keputusan dan tahun."}
            </p>
          </div>
        ) : null}
      </div>

      {/* Modal Catatan Keputusan */}
      {selectedNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#043975]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="riwayat-note-modal-title"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-lg w-full max-w-lg p-6 space-y-4 animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-[#E4E9F0]">
              <div className="space-y-0.5">
                <h3 id="riwayat-note-modal-title" className="text-base font-bold text-[#043975]">
                  Catatan Keputusan Verifikasi
                </h3>
                <span className="text-xs font-semibold text-[#026AA7]">
                  {selectedNote.code} · {selectedNote.author}
                </span>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setSelectedNote(null)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#52647A] leading-relaxed">
              Catatan resmi Kaprodi yang terekam pada arsip usulan dan dapat dilihat dosen pengusul:
            </p>

            <div className="p-4 bg-[#EAF3FA] border border-[#C9D3DF] rounded-md text-sm text-[#172B43] leading-relaxed">
              {noteLoading ? (
                <span className="text-[#52647A]">Memuat catatan verifikasi...</span>
              ) : noteError ? (
                <span className="text-[#B42318] font-medium">{noteError}</span>
              ) : selectedNote.note ? (
                <>&ldquo;{selectedNote.note}&rdquo;</>
              ) : (
                <span className="text-[#52647A]">Belum ada catatan tertulis pada tahap verifikasi ini.</span>
              )}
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
