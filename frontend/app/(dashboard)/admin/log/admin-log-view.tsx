"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  Eye,
  X,
  FileCheck2,
  UserCheck,
  ShieldAlert,
  Activity,
  History,
  Filter,
} from "lucide-react";
import {
  ADMIN_LOG_METRICS,
  type AdminLogItem,
} from "@/lib/data/admin-log-data";

function formatJam(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID",
      { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch { return "—"; }
}

function formatPanjang(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID",
      { day: "numeric", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " WIB";
  } catch { return "—"; }
}

function petaModul(aksi: string): string {
  const a = aksi.toLowerCase();
  if (a.includes("tugaskan") || a.includes("penugasan") || a.includes("assign")) return "Penugasan Reviewer";
  if (a.includes("verifikasi")) return "Verifikasi Berkas";
  if (a.includes("generate") || a.includes("surat") || a.includes("sk") || a.includes("st")) return "Surat Tugas";
  if (a.includes("sumber_dana")) return "Pendanaan";
  if (a.includes("buat_proposal") || a.includes("submit")) return "Pengajuan Proposal";
  if (a.includes("review") || a.includes("kombinasi") || a.includes("keputusan")) return "Hasil Review";
  return "Sistem";
}

function rapikanKeteranganLog(teks?: string | null): string {
  if (!teks) return "";
  return teks
    .replace(/TERIMA_TERIMA\s*->\s*status\s*LOLOS/gi, "Kedua reviewer menerima, usulan lolos")
    .replace(/ADA_REVISI\s*->\s*status\s*PERLU_REVISI/gi, "Terdapat catatan revisi, perlu perbaikan")
    .replace(/TERIMA_TOLAK\s*->\s*status\s*PERLU_KEPUTUSAN/gi, "Perbedaan rekomendasi, menunggu rapat pleno")
    .replace(/MENUNGGU_VERIFIKASI_KAPRODI/g, "Menunggu Verifikasi Kaprodi")
    .replace(/MENUNGGU_VERIFIKASI_ADMIN/g, "Menunggu Verifikasi Admin")
    .replace(/MENUNGGU_REVIEW/g, "Menunggu Penilaian Reviewer")
    .replace(/PERLU_KEPUTUSAN/g, "Menunggu Keputusan Pleno")
    .replace(/PERLU_REVISI/g, "Perlu Revisi")
    .replace(/MENUNGGU_SK_ST/g, "Menunggu Penerbitan SK/ST")
    .replace(/\bSETUJUI\b/g, "Disetujui")
    .replace(/\bLOLOS\b/g, "Lolos")
    .replace(/\bDITOLAK\b/g, "Ditolak")
    .replace(/\bINTERNAL\b/g, "Dana Internal")
    .replace(/\bEKSTERNAL\b/g, "Dana Eksternal")
    .replace(/\bMANDIRI\b/g, "Dana Mandiri")
    .replace(/\s—\s/g, ", ");
}

function petaAksi(aksi: string, keterangan: string): AdminLogItem["aksi"] {
  const a = aksi.toLowerCase();
  const k = (keterangan || "").toUpperCase();
  if (a.includes("login")) return "LOGIN";
  if (a.includes("tugaskan") || a.includes("assign") || a.includes("penugasan")) return "ASSIGN";
  if (a.includes("generate") || a.includes("surat")) return "GENERATE";
  if (a.includes("kombinasi")) {
    if (k.includes("DITOLAK") || k.includes("TOLAK")) return "REJECT";
    if (k.includes("REVISI")) return "UPDATE";
    if (k.includes("LOLOS") || k.includes("TERIMA_TERIMA")) return "APPROVE";
    return "UPDATE";
  }
  if (a.includes("verifikasi")) {
    if (k.includes("TOLAK") || k.includes("REJECT")) return "REJECT";
    if (k.includes("REVISI")) return "UPDATE";
    if (k.includes("SETUJUI") || k.includes("TERIMA")) return "APPROVE";
    return "UPDATE";
  }
  if (a.includes("review")) return "UPDATE";
  if (a.includes("tolak") || a.includes("reject")) return "REJECT";
  if (a.includes("terima") || a.includes("approve")) return "APPROVE";
  return "UPDATE";
}

export function AdminLogView() {
  const [selectedModul, setSelectedModul] = React.useState<string>("all");
  const [selectedAksi, setSelectedAksi] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [activeModalItem, setActiveModalItem] =
    React.useState<AdminLogItem | null>(null);
  const [logItems, setLogItems] = React.useState<AdminLogItem[]>([]);
  const [totalLog, setTotalLog] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadTick, setReloadTick] = React.useState<number>(0);
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const PAGE_SIZE = 10;

  React.useEffect(() => {
    if (!activeModalItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModalItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModalItem]);

  // Data asli dari backend
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const r = await fetch("/api/admin/audit?per=200", { credentials: "include" });
        const b = await r.json().catch(() => null);
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !Array.isArray(b.data?.audit)) {
          setErrorMsg(b?.detail ?? `Gagal memuat log aktivitas (HTTP ${r.status}).`);
          return;
        }
        setTotalLog(Number(b.data.total ?? b.data.audit.length));
        setLogItems(b.data.audit.map((a: { id: string; waktu: string; aksi: string; keterangan: string; oleh?: { nama?: string; nidn?: string }; proposal?: { judul?: string } }) => ({
          id: a.id,
          time: formatJam(a.waktu),
          fullTime: formatPanjang(a.waktu),
          user: a.oleh?.nama ?? "—",
          userRole: a.oleh?.nidn ? `NIDN: ${a.oleh.nidn}` : "",
          userFull: [a.oleh?.nama, a.oleh?.nidn ? `NIDN ${a.oleh.nidn}` : ""].filter(Boolean).join(" · "),
          modul: petaModul(a.aksi),
          aksi: petaAksi(a.aksi, a.keterangan),
          detail: rapikanKeteranganLog(a.keterangan),
          target: a.proposal?.judul ?? "—",
        })));
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  // Filter items
  const filteredItems = React.useMemo(() => {
    return logItems.filter((item) => {
      // Modul filter
      if (
        selectedModul !== "all" &&
        !item.modul.toLowerCase().includes(selectedModul.toLowerCase())
      ) {
        return false;
      }
      // Aksi filter
      if (selectedAksi !== "all" && item.aksi !== selectedAksi) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchUser = item.user.toLowerCase().includes(q);
        const matchRole = item.userRole.toLowerCase().includes(q);
        const matchTarget = item.target.toLowerCase().includes(q);
        const matchDetail = item.detail.toLowerCase().includes(q);
        const matchId = item.id.toLowerCase().includes(q);
        if (!matchUser && !matchRole && !matchTarget && !matchDetail && !matchId) {
          return false;
        }
      }
      return true;
    });
  }, [logItems, selectedModul, selectedAksi, searchQuery]);

  // Reset ke halaman 1 setiap kali filter berubah
  React.useEffect(() => {
    setCurrentPage(1);
  }, [selectedModul, selectedAksi, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedItems = filteredItems.slice(startIndex, startIndex + PAGE_SIZE);

  const renderActionBadge = (aksi: AdminLogItem["aksi"]) => {
    switch (aksi) {
      case "APPROVE":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA]">
            APPROVE
          </span>
        );
      case "ASSIGN":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#DBE9F5] text-[#043975] border border-[#A4C8EB]">
            ASSIGN
          </span>
        );
      case "GENERATE":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFF5D6] text-[#704B00] border border-[#F5D075]">
            GENERATE
          </span>
        );
      case "LOGIN":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#EAF3FA] text-[#043975] border border-[#C9D3DF]">
            MASUK
          </span>
        );
      case "REJECT":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#FDEDEA] text-[#B42318] border border-[#F7B5A9]">
            REJECT
          </span>
        );
      case "UPDATE":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1]">
            UPDATE
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
            {aksi}
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-20 font-montserrat max-w-[1240px] mx-auto w-full">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#52647A]">
          <Link href="/admin" className="hover:text-[#043975] transition-colors">
            Ruang Admin
          </Link>
          <span>/</span>
          <span className="text-[#043975]">Log Aktivitas</span>
        </div>
        <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-tight">
          Log Aktivitas & Jejak Audit (Audit Trail)
        </h1>
        <p className="text-[13px] text-[#52647A] max-w-4xl">
          Catatan riwayat transaksi sistem untuk verifikasi berkas, alokasi reviewer, dan penerbitan Surat Tugas (ST).
        </p>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ADMIN_LOG_METRICS.map((metric, idx) => ({
          ...metric,
          value:
            idx === 0 ? String(totalLog || logItems.length)
            : idx === 1 ? String(logItems.filter((l) => l.modul === "Verifikasi Berkas").length)
            : idx === 2 ? String(logItems.filter((l) => l.aksi === "ASSIGN").length)
            : String(logItems.filter((l) => l.aksi === "REJECT").length),
          subtext:
            idx === 0 && totalLog > logItems.length
              ? `Menampilkan ${logItems.length} terbaru dari ${totalLog} log`
              : metric.subtext,
        })).map((metric, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between"
          >
            <div className="text-[12px] font-bold text-[#52647A]">
              {metric.label}
            </div>
            <div
              className={`text-2xl sm:text-3xl font-extrabold my-1.5 ${
                metric.highlight ? "text-[#176443]" : "text-[#172B43]"
              }`}
            >
              {metric.value}
            </div>
            <div className="text-[11px] text-[#64748B]">
              {metric.subtext}
            </div>
          </div>
        ))}
      </div>

      {/* Panel Table Card */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        {/* Toolbar & Filters */}
        <div className="p-4 sm:p-5 border-b border-[#E4E9F0] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#F8FAFC]">
          <div className="flex flex-wrap items-center gap-3">
            {/* Filter Modul */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="filterModul"
                className="text-xs font-bold text-[#52647A] shrink-0"
              >
                Modul:
              </label>
              <select
                id="filterModul"
                value={selectedModul}
                onChange={(e) => setSelectedModul(e.target.value)}
                className="text-xs font-medium bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
              >
                <option value="all">Semua Modul</option>
                <option value="Pengajuan Proposal">Pengajuan Proposal</option>
                <option value="Verifikasi Berkas">Verifikasi Berkas</option>
                <option value="Penugasan Reviewer">Penugasan Reviewer</option>
                <option value="Hasil Review">Hasil Review & Putusan</option>
                <option value="Pendanaan">Pendanaan</option>
                <option value="Surat Tugas">Penerbitan Surat Tugas (ST)</option>
              </select>
            </div>

            {/* Filter Aksi */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="filterAksi"
                className="text-xs font-bold text-[#52647A] shrink-0"
              >
                Tipe Aksi:
              </label>
              <select
                id="filterAksi"
                value={selectedAksi}
                onChange={(e) => setSelectedAksi(e.target.value)}
                className="text-xs font-medium bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
              >
                <option value="all">Semua Aksi</option>
                <option value="APPROVE">Persetujuan (APPROVE)</option>
                <option value="ASSIGN">Penugasan (ASSIGN)</option>
                <option value="GENERATE">Penerbitan (GENERATE)</option>
                <option value="REJECT">Penolakan (REJECT)</option>
                <option value="UPDATE">Pembaruan (UPDATE)</option>
              </select>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari civitas, ID berkas, rincian..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] placeholder-[#64748B] outline-none focus:border-[#026AA7]"
            />
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4E9F0] bg-[#F8FAFC] text-[#52647A] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 w-[130px]">Waktu (WIB)</th>
                <th className="py-3 px-4 w-[190px]">Pengguna (Pelaku)</th>
                <th className="py-3 px-4 w-[160px]">Modul</th>
                <th className="py-3 px-4 w-[110px]">Aksi</th>
                <th className="py-3 px-4">Rincian Aktivitas Operasional</th>
                <th className="py-3 px-4 w-[130px]">Entitas Target</th>
                <th className="py-3 px-4 w-[90px] text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0] text-[#172B43]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#52647A] text-xs">
                    Memuat log aktivitas...
                  </td>
                </tr>
              ) : errorMsg ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs">
                    <div className="text-[#B42318] font-semibold mb-2">{errorMsg}</div>
                    <button
                      type="button"
                      onClick={() => setReloadTick((t) => t + 1)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-md hover:bg-[#EAF3FA] cursor-pointer"
                    >
                      Coba Lagi
                    </button>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-[#52647A] text-xs"
                  >
                    {logItems.length === 0 ? (
                      "Belum ada catatan log aktivitas."
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <span>Tidak ada catatan log aktivitas yang sesuai dengan filter pencarian.</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedModul("all");
                            setSelectedAksi("all");
                            setSearchQuery("");
                          }}
                          className="px-3 py-1 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-md hover:bg-[#EAF3FA] cursor-pointer"
                        >
                          Reset Filter
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F8FAFD] transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-[11px] text-[#52647A] whitespace-nowrap">
                      {item.time}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#172B43] leading-snug">
                        {item.user}
                      </div>
                      <div className="text-[11px] font-semibold text-[#52647A]">
                        {item.userRole}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#172B43]">
                      {item.modul}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {renderActionBadge(item.aksi)}
                    </td>
                    <td className="py-3 px-4 text-[#172B43] leading-relaxed max-w-md">
                      {item.detail}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <strong className="text-[#043975] font-mono font-bold text-xs">
                        {item.target}
                      </strong>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setActiveModalItem(item)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#043975] bg-white hover:bg-[#EAF3FA] border border-[#C9D3DF] rounded-md transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Lihat</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info + Pagination */}
        <div className="p-3 sm:px-4 border-t border-[#E4E9F0] bg-[#F8FAFC] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#52647A]">
          <span>
            Menampilkan{" "}
            <strong>
              {filteredItems.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + PAGE_SIZE, filteredItems.length)}
            </strong>{" "}
            dari <strong>{filteredItems.length}</strong> log transaksi audit
          </span>
          {totalPages > 1 ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-md border border-[#C9D3DF] bg-white text-[#043975] font-semibold hover:bg-[#EAF3FA] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Sebelumnya
              </button>
              <span className="px-2 font-semibold text-[#172B43]">
                Hal. {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded-md border border-[#C9D3DF] bg-white text-[#043975] font-semibold hover:bg-[#EAF3FA] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Berikutnya
              </button>
            </div>
          ) : (
            <span className="font-semibold text-[#176443]">
              Log Audit Append-Only
            </span>
          )}
        </div>
      </div>

      {/* Modal Detail Audit Trail */}
      {activeModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-xl w-full p-6 shadow-xl space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#043975]">
                  Detail Jejak Audit ({activeModalItem.id.slice(0, 8).toUpperCase()})
                </h3>
                <span className="text-[11px] text-[#52647A]">
                  Catatan digital transaksional sistem untuk kepatuhan tata kelola
                </span>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setActiveModalItem(null)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="border border-[#E4E9F0] rounded-xl overflow-hidden divide-y divide-[#E4E9F0] text-xs">
              <div className="grid grid-cols-3 p-3 bg-[#F8FAFC]">
                <span className="font-semibold text-[#52647A]">Event ID</span>
                <span className="col-span-2 font-mono font-bold text-[#043975]" title={activeModalItem.id}>
                  {activeModalItem.id.slice(0, 8).toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-3 p-3">
                <span className="font-semibold text-[#52647A]">Waktu Pencatatan</span>
                <span className="col-span-2 text-[#172B43]">
                  {activeModalItem.fullTime}
                </span>
              </div>
              <div className="grid grid-cols-3 p-3 bg-[#F8FAFC]">
                <span className="font-semibold text-[#52647A]">Pengguna (Pelaku)</span>
                <span className="col-span-2 font-bold text-[#172B43]">
                  {activeModalItem.userFull}
                </span>
              </div>
              <div className="grid grid-cols-3 p-3">
                <span className="font-semibold text-[#52647A]">Modul Sistem</span>
                <span className="col-span-2 text-[#172B43]">
                  {activeModalItem.modul}
                </span>
              </div>
              <div className="grid grid-cols-3 p-3 bg-[#F8FAFC]">
                <span className="font-semibold text-[#52647A]">Tipe Tindakan</span>
                <div className="col-span-2">
                  {renderActionBadge(activeModalItem.aksi)}
                </div>
              </div>
              <div className="grid grid-cols-3 p-3">
                <span className="font-semibold text-[#52647A]">Entitas Terdampak</span>
                <span className="col-span-2 font-mono font-bold text-[#043975]">
                  {activeModalItem.target}
                </span>
              </div>
              <div className="grid grid-cols-3 p-3 bg-[#F8FAFC]">
                <span className="font-semibold text-[#52647A]">Rincian Transaksi</span>
                <span className="col-span-2 text-[#172B43] leading-relaxed">
                  {activeModalItem.detail}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#E4E9F0]">
              <button
                type="button"
                onClick={() => setActiveModalItem(null)}
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#C9D3DF] text-xs font-bold text-[#172B43] rounded-lg transition-colors cursor-pointer"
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

