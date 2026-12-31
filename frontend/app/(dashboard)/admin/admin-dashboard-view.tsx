"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  Users,
  Clock,
  FileText,
  List,
} from "lucide-react";
import {
  ADMIN_KPI_METRICS,
  type AdminQueueItem,
} from "@/lib/data/admin-dashboard-data";

function tgl(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

const LABEL_STATUS_ADMIN: Record<string, string> = {
  MENUNGGU_VERIFIKASI_ADMIN: "Menunggu Verifikasi Admin",
  MENUNGGU_VERIFIKASI_KAPRODI: "Menunggu Verifikasi Kaprodi",
  MENUNGGU_REVIEW: "Menunggu Penugasan / Review",
  PERLU_KEPUTUSAN: "Menunggu Keputusan Pleno",
  MENUNGGU_SK_ST: "Siap Penerbitan SK/ST",
  LOLOS: "Lolos Didanai",
  PERLU_REVISI: "Perlu Revisi",
  SELESAI: "Selesai",
};

const HITUNG: Record<string, "verifikasi" | "reviewer" | "dokumen" | null> = {
  MENUNGGU_VERIFIKASI_ADMIN: "verifikasi",
  MENUNGGU_REVIEW: "reviewer",
  PERLU_KEPUTUSAN: "reviewer",
  MENUNGGU_SK_ST: "dokumen",
  LOLOS: "dokumen",
};

export function AdminDashboardView() {
  const [activeTab, setActiveTab] = React.useState<
    "all" | "verifikasi" | "reviewer" | "dokumen"
  >("all");
  const [queueItems, setQueueItems] = React.useState<AdminQueueItem[]>([]);
  const [kpi, setKpi] = React.useState<typeof ADMIN_KPI_METRICS>(ADMIN_KPI_METRICS);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadTick, setReloadTick] = React.useState(0);
  const [activePeriode, setActivePeriode] = React.useState("");

  // Data asli dari backend
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const [r, rp] = await Promise.all([
          fetch("/api/proposal?per=100", { credentials: "include" }),
          fetch("/api/admin/periode", { credentials: "include" }),
        ]);
        const [b, bp] = await Promise.all([
          r.json().catch(() => null),
          rp.json().catch(() => null),
        ]);
        if (batal) return;
        const aktif = Array.isArray(bp?.data?.periode)
          ? bp.data.periode.find((p: { aktif?: boolean; nama?: string }) => p.aktif)
          : null;
        if (aktif?.nama) setActivePeriode(String(aktif.nama));

        if (!r.ok || b?.status !== "success" || !Array.isArray(b.data?.proposals)) {
          setErrorMsg(b?.detail ?? `Gagal memuat data antrean (HTTP ${r.status}).`);
          return;
        }
        const props = b.data.proposals as Array<{
          id: string; judul?: string; jenis?: string; status?: string; createdAt?: string;
          dosen?: { nama?: string; nidn?: string }; programStudi?: { nama?: string };
          dokumen?: { nomorSk?: string | null; nomorSt?: string | null } | null;
        }>;
        const hitung = (pred: (s: string) => boolean) => props.filter(p => pred(p.status ?? "")).length;
        const siapSt = (p: (typeof props)[number]) =>
          (p.status === "MENUNGGU_SK_ST" || p.status === "LOLOS") && !p.dokumen?.nomorSt;

        setQueueItems(props
          .filter(p => {
            const tipe = HITUNG[p.status ?? ""];
            if (!tipe) return false;
            if (tipe === "dokumen" && p.dokumen?.nomorSt) return false;
            return true;
          })
          .map(p => {
            const tipe = HITUNG[p.status ?? ""] as "verifikasi" | "reviewer" | "dokumen";
            const href =
              tipe === "verifikasi"
                ? "/admin/verifikasi"
                : tipe === "reviewer"
                  ? "/admin/penugasan"
                  : "/admin/surat-tugas";
            return {
              id: p.id,
              code: p.id.slice(0, 8).toUpperCase(),
              type: tipe,
              title: p.judul ?? "",
              author: p.dosen?.nama ?? "—",
              nidn: p.dosen?.nidn ?? "—",
              prodi: p.programStudi?.nama ?? "—",
              metaSubtext: `Diajukan ${tgl(p.createdAt)}`,
              status: (tipe === "verifikasi" ? "warning" : tipe === "dokumen" ? "success" : "info") as "warning" | "info" | "success",
              statusLabel: LABEL_STATUS_ADMIN[p.status ?? ""] ?? (p.status ?? "").replaceAll("_", " "),
              statusNote: "",
              actionText: tipe === "verifikasi" ? "Verifikasi" : tipe === "reviewer" ? "Tugaskan" : "Terbitkan ST",
              actionHref: href,
              actionType: "primary" as const,
            };
          }));

        setKpi(ADMIN_KPI_METRICS.map((m, i) => {
          if (i === 0) return { ...m, value: String(hitung(s => s === "MENUNGGU_VERIFIKASI_ADMIN")) };
          if (i === 1) return { ...m, value: String(hitung(s => s === "MENUNGGU_REVIEW")) };
          if (i === 2) return { ...m, value: String(hitung(s => s === "PERLU_KEPUTUSAN")) };
          return { ...m, value: String(props.filter(siapSt).length) };
        }));
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  const filteredItems = React.useMemo(() => {
    if (activeTab === "all") return queueItems;
    return queueItems.filter((item) => item.type === activeTab);
  }, [queueItems, activeTab]);

  const counts = React.useMemo(() => {
    return {
      all: queueItems.length,
      verifikasi: queueItems.filter((i) => i.type === "verifikasi").length,
      reviewer: queueItems.filter((i) => i.type === "reviewer").length,
      dokumen: queueItems.filter((i) => i.type === "dokumen").length,
    };
  }, [queueItems]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
          Dashboard Admin LPPM
        </h1>
        <p className="text-xs sm:text-[13px] text-[#52647A]">
          Ringkasan antrean operasional verifikasi berkas, penugasan reviewer, dan penerbitan Surat Tugas.
        </p>
      </div>

      {/* Alert Banner: hanya tampil bila benar-benar ada usulan menunggu verifikasi admin */}
      {counts.verifikasi > 0 && (
        <div className="bg-[#FFF5D6] border border-[#F5D075] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#FFE79A] text-[#704B00] flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#704B00] leading-snug">
                Antrean Verifikasi Administratif Menunggu Pemeriksaan
              </h3>
              <p className="text-xs text-[#704B00]/90 mt-1 leading-relaxed">
                Terdapat <strong>{counts.verifikasi} usulan proposal baru</strong> dari dosen pengusul yang menunggu verifikasi kelengkapan berkas administratif LPPM.
              </p>
            </div>
          </div>
          <Link
            href="/admin/verifikasi"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors shrink-0 shadow-xs w-fit"
          >
            <span>Proses Verifikasi Sekarang</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Metrics Grid (4 Kartu) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpi.map((kpi, index) => (
          <div
            key={index}
            className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-[0.5px]">
                {kpi.label}
              </span>
              <div className="w-7 h-7 rounded-md bg-[#EAF3FA] text-[#043975] flex items-center justify-center">
                {index === 0 && <CheckSquare className="w-3.5 h-3.5" />}
                {index === 1 && <Users className="w-3.5 h-3.5" />}
                {index === 2 && <Clock className="w-3.5 h-3.5" />}
                {index === 3 && <FileText className="w-3.5 h-3.5" />}
              </div>
            </div>
            <div className="my-2">
              <span className="text-3xl font-bold text-[#043975] leading-none">
                {loading ? "…" : kpi.value}
              </span>
            </div>
            <p className="text-xs text-[#52647A] leading-snug">{kpi.subtext}</p>
          </div>
        ))}
      </div>

      {/* Tabel Antrean Tindakan Cepat Admin */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        {/* Panel Header */}
        <div className="px-6 py-4.5 border-b border-[#C9D3DF] bg-[#EAF3FA] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#043975]">
              Antrean Tindakan Cepat Usulan Hibah
            </h2>
            <div className="text-xs text-[#52647A] font-medium mt-0.5">
              Daftar usulan yang memerlukan tindak lanjut operasional oleh Admin LPPM hari ini.
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-nowrap overflow-x-auto max-w-full">
            {/* Filter Tabs */}
            <div
              className="inline-flex items-center gap-1 bg-white border border-[#C9D3DF] rounded-lg p-[3px] shrink-0"
              role="tablist"
              aria-label="Filter Jenis Antrean"
            >
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                role="tab"
                aria-selected={activeTab === "all"}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors cursor-pointer border-0 ${
                  activeTab === "all"
                    ? "bg-[#043975] text-white"
                    : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
                }`}
              >
                <span>Semua Antrean</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-[2px] leading-none ${
                    activeTab === "all"
                      ? "bg-white/25 text-white"
                      : "bg-black/8 text-[#52647A]"
                  }`}
                >
                  {counts.all}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("verifikasi")}
                role="tab"
                aria-selected={activeTab === "verifikasi"}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors cursor-pointer border-0 ${
                  activeTab === "verifikasi"
                    ? "bg-[#043975] text-white"
                    : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
                }`}
              >
                <span>Verifikasi</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-[2px] leading-none ${
                    activeTab === "verifikasi"
                      ? "bg-white/25 text-white"
                      : "bg-black/8 text-[#52647A]"
                  }`}
                >
                  {counts.verifikasi}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("reviewer")}
                role="tab"
                aria-selected={activeTab === "reviewer"}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors cursor-pointer border-0 ${
                  activeTab === "reviewer"
                    ? "bg-[#043975] text-white"
                    : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
                }`}
              >
                <span>Penugasan</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-[2px] leading-none ${
                    activeTab === "reviewer"
                      ? "bg-white/25 text-white"
                      : "bg-black/8 text-[#52647A]"
                  }`}
                >
                  {counts.reviewer}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("dokumen")}
                role="tab"
                aria-selected={activeTab === "dokumen"}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors cursor-pointer border-0 ${
                  activeTab === "dokumen"
                    ? "bg-[#043975] text-white"
                    : "text-[#52647A] hover:text-[#043975] hover:bg-[#EAF3FA]"
                }`}
              >
                <span>Dokumen</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-[2px] leading-none ${
                    activeTab === "dokumen"
                      ? "bg-white/25 text-white"
                      : "bg-black/8 text-[#52647A]"
                  }`}
                >
                  {counts.dokumen}
                </span>
              </button>
            </div>

            <Link
              href="/admin/verifikasi"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#043975] bg-white text-[#043975] hover:bg-[#EAF3FA] transition-colors whitespace-nowrap shrink-0"
            >
              <List className="w-3.5 h-3.5" />
              <span>Lihat Semua Usulan</span>
            </Link>
          </div>
        </div>

        {/* Tabel Data */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-[#C9D3DF] bg-white">
                <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[130px]">
                  Kode Usulan
                </th>
                <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px]">
                  Judul Usulan & Ketua Pengusul
                </th>
                <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[180px]">
                  Program Studi
                </th>
                <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[220px]">
                  Tahapan & Status
                </th>
                <th className="px-5 py-3.5 text-xs font-bold text-[#043975] uppercase tracking-[0.5px] w-[170px] text-right">
                  Tindakan Admin
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-xs text-[#52647A]">
                    Memuat antrean tindakan...
                  </td>
                </tr>
              ) : errorMsg ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-xs">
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
                  <td colSpan={5} className="px-5 py-10 text-center text-xs text-[#52647A]">
                    {queueItems.length === 0
                      ? "Tidak ada antrean prioritas saat ini. Semua usulan sudah diproses."
                      : "Tidak ada usulan pada kategori antrean ini."}
                  </td>
                </tr>
              ) : filteredItems.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-[#F8FAFD] transition-colors"
                >
                  {/* Kode Usulan */}
                  <td className="px-5 py-4.5 align-middle">
                    <span className="font-bold text-[#043975] text-sm">
                      {item.code}
                    </span>
                  </td>

                  {/* Judul & Pengusul */}
                  <td className="px-5 py-4.5 align-middle">
                    <div className="font-bold text-[#172B43] mb-1 leading-snug">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#52647A]">
                      <strong className="text-[#172B43]">{item.author}</strong>{" "}
                      · NIDN: {item.nidn}
                    </div>
                  </td>

                  {/* Program Studi & Meta */}
                  <td className="px-5 py-4.5 align-middle">
                    <div className="font-semibold text-[#172B43] text-xs">
                      {item.prodi}
                    </div>
                    <div className="text-[11px] text-[#52647A] mt-0.5">
                      {item.metaSubtext}
                    </div>
                  </td>

                  {/* Tahapan & Status (Clean Plain Typography) */}
                  <td className="px-5 py-4.5 align-middle">
                    <span
                      className={`text-xs font-bold tracking-[0.3px] inline-block ${
                        item.status === "warning"
                          ? "text-[#854D0E]"
                          : item.status === "info"
                          ? "text-[#043975]"
                          : "text-[#166534]"
                      }`}
                    >
                      {item.statusLabel}
                    </span>
                    <div className="text-[11px] text-[#52647A] mt-0.5">
                      {item.statusNote}
                    </div>
                  </td>

                  {/* Tindakan Admin */}
                  <td className="px-5 py-4.5 align-middle text-right">
                    <Link
                      href={item.actionHref}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors shadow-2xs ${
                        item.actionType === "primary"
                          ? "bg-[#043975] text-white hover:bg-[#032B59]"
                          : "border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#F4F6F9]"
                      }`}
                    >
                      <span>{item.actionText}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Panel Footer */}
        <div className="px-6 py-4 border-t border-[#E4E9F0] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#52647A]">
          <div>
            Menampilkan{" "}
            <strong className="text-[#043975] font-bold">
              {filteredItems.length}
            </strong>{" "}
            usulan prioritas yang memerlukan tindak lanjut Admin.
          </div>
          {activePeriode && (
            <div className="text-[11px]">
              {activePeriode}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
