"use client";

import * as React from "react";
import {
  Search,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  X,
  FileCheck,
  Send,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  type ProposalVerifikasi,
  type SkemaType,
  type ProdiType,
  type StatusVerifikasi,
} from "@/lib/data/admin-verifikasi-data";

const PETA_STATUS: Record<string, StatusVerifikasi> = {
  DRAFT: "MENUNGGU",
  MENUNGGU_VERIFIKASI_ADMIN: "MENUNGGU",
  MENUNGGU_VERIFIKASI_KAPRODI: "LOLOS",
  MENUNGGU_REVIEW: "LOLOS",
  PERLU_KEPUTUSAN: "LOLOS",
  MENUNGGU_SK_ST: "LOLOS",
  PERLU_REVISI: "REVISI",
  DITOLAK: "REVISI",
  LOLOS: "LOLOS",
  DITERIMA_KAPRODI: "LOLOS",
  SELESAI: "LOLOS",
};

const LABEL_STATUS_NOTE: Record<string, string> = {
  DRAFT: "Masih Draf",
  MENUNGGU_VERIFIKASI_KAPRODI: "Menunggu Verifikasi Kaprodi",
  MENUNGGU_VERIFIKASI_ADMIN: "Menunggu Verifikasi Admin",
  MENUNGGU_REVIEW: "Dalam Penilaian Reviewer",
  PERLU_REVISI: "Perlu Revisi Pengusul",
  PERLU_KEPUTUSAN: "Menunggu Keputusan Pleno",
  MENUNGGU_SK_ST: "Siap Penerbitan SK/ST",
  LOLOS: "Lolos Didanai",
  DITOLAK: "Ditolak",
  SELESAI: "Selesai",
};

const PETA_SKEMA: Record<string, SkemaType> = {
  PENELITIAN: "PTU", PENGABDIAN: "PDP", KKN: "PKM",
};

function tgl(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

export function AdminVerifikasiView() {
  const [items, setItems] = React.useState<ProposalVerifikasi[]>([]);
  const [prodiList, setProdiList] = React.useState<Array<{ kode: string; nama: string }>>([]);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadTick, setReloadTick] = React.useState(0);
  const [activePeriode, setActivePeriode] = React.useState("");

  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [r, rp] = await Promise.all([
          fetch("/api/admin/prodi", { credentials: "include" }),
          fetch("/api/admin/periode", { credentials: "include" }),
        ]);
        const [b, bp] = await Promise.all([r.json().catch(() => null), rp.json().catch(() => null)]);
        if (batal) return;
        if (b?.status === "success" && Array.isArray(b.data?.prodi)) {
          setProdiList(b.data.prodi);
        }
        const aktif = Array.isArray(bp?.data?.periode)
          ? bp.data.periode.find((p: { aktif?: boolean; nama?: string }) => p.aktif)
          : null;
        if (aktif?.nama) setActivePeriode(String(aktif.nama));
      } catch { /* tetap kosong */ }
    })();
    return () => { batal = true; };
  }, []);

  // Data asli dari backend
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100", { credentials: "include" });
        const b = await r.json().catch(() => null);
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !Array.isArray(b.data?.proposals)) {
          setErrorMsg(b?.detail ?? `Gagal memuat data verifikasi (HTTP ${r.status}).`);
          return;
        }
        setItems(
          b.data.proposals
            .filter((p: { status?: string }) => p.status !== "DRAFT")
            .map((p: {
          id: string; jenis?: string; judul?: string; anggaran?: number | null;
          status?: string; createdAt?: string;
          dosen?: { nidn?: string; nama?: string };
          programStudi?: { kode?: string; nama?: string };
          fieldTambahan?: Record<string, string> | null;
        }) => ({
          id: p.id,
          kode: p.id.slice(0, 8).toUpperCase(),
          tanggalMasuk: tgl(p.createdAt),
          judul: p.judul ?? "",
          pengusulNama: p.dosen?.nama ?? "—",
          pengusulNidn: p.dosen?.nidn ?? "—",
          prodiCode: (p.programStudi?.kode ?? "TI") as ProdiType,
          prodiNama: p.programStudi?.nama ?? "—",
          skemaCode: PETA_SKEMA[p.jenis ?? "PENELITIAN"] ?? "PTU",
          skemaNama: p.jenis ?? "PENELITIAN",
          pagu: p.anggaran && Number(p.anggaran) > 0 ? `Rp ${Number(p.anggaran).toLocaleString("id-ID")}` : "—",
          status: PETA_STATUS[p.status ?? "DRAFT"] ?? "MENUNGGU",
          statusNote: LABEL_STATUS_NOTE[p.status ?? ""] ?? p.status ?? "",
          rawStatus: p.status ?? "",
          driveLink: p.fieldTambahan?.["Tautan Drive"] ?? "",
        })));
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);
  const [keyword, setKeyword] = React.useState("");
  const [filterSkema, setFilterSkema] = React.useState<string>("all");
  const [filterProdi, setFilterProdi] = React.useState<string>("all");
  const [filterStatus, setFilterStatus] = React.useState<string>("all");

  // Modal State
  const [selectedProposal, setSelectedProposal] = React.useState<ProposalVerifikasi | null>(null);
  const [targetKaprodi, setTargetKaprodi] = React.useState<ProdiType>("TI");
  const [catatanAdmin, setCatatanAdmin] = React.useState("");

  // Handle open modal
  const handleOpenModal = (prop: ProposalVerifikasi) => {
    setSelectedProposal(prop);
    setTargetKaprodi(prop.targetKaprodi || prop.prodiCode);
    setCatatanAdmin(prop.catatanAdmin || "");
  };

  const handleCloseModal = () => {
    setSelectedProposal(null);
  };

  // Action: Lolos Administratif
  const handleApprove = async () => {
    if (!selectedProposal) return;

    try {
      const res = await fetch(`/api/proposal/${selectedProposal.id}/verifikasi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          keputusan: "SETUJUI",
          catatan: catatanAdmin.trim() || undefined,
        }),
      });
      const body = await res.json();
      if (body?.status !== "success") {
        toast.error("Verifikasi Gagal", {
          description: body?.detail ?? `Status ${res.status}`,
        });
        return;
      }

      const nextRaw = body?.data?.proposal?.status ?? "MENUNGGU_VERIFIKASI_KAPRODI";
      setItems((prev) =>
        prev.map((item) =>
          item.id === selectedProposal.id
            ? {
                ...item,
                status: "LOLOS",
                statusNote: LABEL_STATUS_NOTE[nextRaw] ?? nextRaw,
                rawStatus: nextRaw,
                catatanAdmin: catatanAdmin,
              }
            : item
        )
      );

      toast.success("Proposal Lolos Verifikasi Administratif", {
        description: `Usulan ${selectedProposal.kode} berhasil disetujui dan diteruskan ke Kaprodi untuk verifikasi keilmuan.`,
      });
      handleCloseModal();
    } catch {
      toast.error("Koneksi Gagal", { description: "Tidak dapat terhubung ke server LPPM." });
    }
  };

  // Action: Minta Revisi
  const handleRevision = async () => {
    if (!selectedProposal) return;
    if (!catatanAdmin.trim()) {
      toast.error("Catatan Revisi Wajib Diisi", {
        description: "Tuliskan keterangan berkas yang kurang atau perbaikan tautan Drive untuk dosen pengusul.",
      });
      return;
    }

    try {
      const res = await fetch(`/api/proposal/${selectedProposal.id}/verifikasi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          keputusan: "REVISI",
          catatan: catatanAdmin.trim(),
        }),
      });
      const body = await res.json();
      if (body?.status !== "success") {
        toast.error("Permintaan Revisi Gagal", {
          description: body?.detail ?? `Status ${res.status}`,
        });
        return;
      }

      setItems((prev) =>
        prev.map((item) =>
          item.id === selectedProposal.id
            ? {
                ...item,
                status: "REVISI",
                statusNote: "Perlu Revisi Administratif",
                catatanAdmin: catatanAdmin,
              }
            : item
        )
      );

      toast.warning("Permintaan Revisi Terkirim", {
        description: `Catatan perbaikan untuk usulan ${selectedProposal.kode} telah tersimpan di database.`,
      });
      handleCloseModal();
    } catch {
      toast.error("Koneksi Gagal", { description: "Tidak dapat terhubung ke server LPPM." });
    }
  };

  // Filtered Items
  const filteredProposals = React.useMemo(() => {
    return items.filter((item) => {
      // Keyword
      if (keyword.trim()) {
        const query = keyword.toLowerCase();
        const matchKode = item.kode.toLowerCase().includes(query);
        const matchJudul = item.judul.toLowerCase().includes(query);
        const matchNama = item.pengusulNama.toLowerCase().includes(query);
        const matchNidn = item.pengusulNidn.includes(query);
        if (!matchKode && !matchJudul && !matchNama && !matchNidn) return false;
      }
      // Skema
      if (filterSkema !== "all" && item.skemaCode !== filterSkema) return false;
      // Prodi
      if (filterProdi !== "all" && item.prodiCode !== filterProdi) return false;
      // Status
      if (filterStatus !== "all" && item.status !== filterStatus) return false;

      return true;
    });
  }, [items, keyword, filterSkema, filterProdi, filterStatus]);

  const stats = React.useMemo(() => {
    return {
      total: items.length,
      menunggu: items.filter((i) => i.status === "MENUNGGU").length,
      lolos: items.filter((i) => i.status === "LOLOS").length,
      revisi: items.filter((i) => i.status === "REVISI").length,
    };
  }, [items]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#043975] tracking-tight">
          Verifikasi Administratif Usulan Proposal
        </h1>
        <p className="text-xs sm:text-sm text-[#52647A] mt-1">
          Pemeriksaan kelengkapan berkas usulan dosen, validasi izin Google Drive, serta penerusan berkas ke Kaprodi terkait.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#52647A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="filter-keyword"
            type="text"
            aria-label="Cari kode usulan, judul proposal, atau nama dosen"
            placeholder="Cari kode usulan, judul proposal, atau nama dosen..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs sm:text-sm text-[#172B43] placeholder-[#52647A] focus:outline-none focus:ring-2 focus:ring-[#0384D6] focus:bg-white transition-all"
            suppressHydrationWarning
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filter Skema */}
          <select
            id="filter-skema"
            aria-label="Filter Skema Proposal"
            value={filterSkema}
            onChange={(e) => setFilterSkema(e.target.value)}
            className="px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs sm:text-sm text-[#172B43] font-medium focus:outline-none focus:ring-2 focus:ring-[#0384D6] transition-all cursor-pointer"
          >
            <option value="all">Semua Skema</option>
            <option value="PTU">Penelitian Terapan Unggulan (PTU)</option>
            <option value="PDP">Penelitian Dosen Pemula (PDP)</option>
            <option value="PKM">Pengabdian Kemitraan (PKM)</option>
          </select>

          {/* Filter Prodi */}
          <select
            id="filter-prodi"
            aria-label="Filter Program Studi"
            value={filterProdi}
            onChange={(e) => setFilterProdi(e.target.value)}
            className="px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs sm:text-sm text-[#172B43] font-medium focus:outline-none focus:ring-2 focus:ring-[#0384D6] transition-all cursor-pointer"
          >
            <option value="all">Semua Program Studi</option>
            {prodiList.map((p) => (
              <option key={p.kode} value={p.kode}>
                {p.nama}
              </option>
            ))}
          </select>

          {/* Filter Status */}
          <select
            id="filter-status"
            aria-label="Filter Status Verifikasi"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs sm:text-sm text-[#172B43] font-medium focus:outline-none focus:ring-2 focus:ring-[#0384D6] transition-all cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="MENUNGGU">Menunggu Pemeriksaan ({stats.menunggu})</option>
            <option value="LOLOS">Lolos Administrasi ({stats.lolos})</option>
            <option value="REVISI">Perlu Revisi ({stats.revisi})</option>
          </select>
        </div>
      </div>

      {/* Tabel Antrean Verifikasi */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse" id="table-verifikasi">
            <thead>
              <tr className="border-b border-[#C9D3DF] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
                <th className="py-3.5 px-4 sm:px-5 w-[140px]">Kode & Tanggal</th>
                <th className="py-3.5 px-4 sm:px-5">Judul Usulan & Tim Pengusul</th>
                <th className="py-3.5 px-4 sm:px-5 w-[160px]">Skema & Plafon</th>
                <th className="py-3.5 px-4 sm:px-5 w-[170px]">Status Pemeriksaan</th>
                <th className="py-3.5 px-4 sm:px-5 w-[190px] text-center">Aksi Administratif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#52647A] text-xs">
                    Memuat data verifikasi berkas...
                  </td>
                </tr>
              ) : errorMsg ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs">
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
              ) : filteredProposals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#52647A]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Search className="w-8 h-8 text-[#C9D3DF]" />
                      <p className="font-semibold text-sm">
                        {items.length === 0
                          ? "Belum ada usulan proposal yang diajukan"
                          : "Tidak ada usulan proposal yang cocok"}
                      </p>
                      {items.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setKeyword("");
                            setFilterSkema("all");
                            setFilterProdi("all");
                            setFilterStatus("all");
                          }}
                          className="px-3 py-1 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-md hover:bg-[#EAF3FA] cursor-pointer"
                        >
                          Reset Filter
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProposals.map((prop) => {
                  return (
                    <tr
                      key={prop.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                      id={`row-${prop.kode}`}
                    >
                      <td className="py-4 px-4 sm:px-5 align-top">
                        <div className="font-bold text-[#043975]">{prop.kode}</div>
                        <div className="text-[11px] text-[#52647A] mt-0.5">
                          Masuk: {prop.tanggalMasuk}
                        </div>
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top">
                        <div className="font-bold text-[#043975] leading-snug">
                          {prop.judul}
                        </div>
                        <div className="text-xs text-[#52647A] mt-1">
                          Pengusul: <span className="font-medium text-[#172B43]">{prop.pengusulNama}</span> ·{" "}
                          <span>{prop.prodiNama}</span>
                        </div>
                        {prop.catatanAdmin && prop.status === "REVISI" && (
                          <div className="mt-1.5 p-2 bg-[#FDEDEA] border border-[#F7B5A9] rounded-lg text-[11px] text-[#B42318] leading-relaxed">
                            <span className="font-bold">Catatan Admin:</span> {prop.catatanAdmin}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top">
                        <div className="font-semibold text-[#043975]">{prop.skemaNama}</div>
                        <div className="text-[11px] text-[#52647A] mt-0.5">
                          Pagu: {prop.pagu}
                        </div>
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top">
                        {prop.status === "MENUNGGU" && (
                          <div>
                            <span className="text-xs font-bold text-[#854D0E] block">
                              MENUNGGU PEMERIKSAAN
                            </span>
                            <span className="text-[11px] text-[#52647A]">
                              {prop.statusNote}
                            </span>
                          </div>
                        )}
                        {prop.status === "LOLOS" && (
                          <div>
                            <span className="text-xs font-bold text-[#176443] block">
                              LOLOS ADMINISTRASI
                            </span>
                            <span className="text-[11px] text-[#52647A]">
                              {prop.statusNote}
                            </span>
                          </div>
                        )}
                        {prop.status === "REVISI" && (
                          <div>
                            <span className="text-xs font-bold text-[#B42318] block">
                              {(prop as ProposalVerifikasi & { rawStatus?: string }).rawStatus === "DITOLAK"
                                ? "DITOLAK"
                                : "PERLU REVISI"}
                            </span>
                            <span className="text-[11px] text-[#52647A]">
                              {prop.statusNote}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {(prop as ProposalVerifikasi & { rawStatus?: string }).rawStatus === "MENUNGGU_VERIFIKASI_ADMIN" ? (
                            <button
                              type="button"
                              onClick={() => handleOpenModal(prop)}
                              className="px-3 py-1.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg shadow-2xs transition-all cursor-pointer"
                            >
                              Periksa Berkas
                            </button>
                          ) : (prop as ProposalVerifikasi & { rawStatus?: string }).rawStatus === "MENUNGGU_VERIFIKASI_KAPRODI" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                              <Clock className="w-3 h-3" />
                              Menunggu Kaprodi
                            </span>
                          ) : (prop as ProposalVerifikasi & { rawStatus?: string }).rawStatus === "DRAFT" ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold">
                              Draf Dosen
                            </span>
                          ) : prop.status === "LOLOS" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                              <CheckCircle2 className="w-3 h-3" />
                              Sudah Diverifikasi
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-50 text-red-700 border border-red-200 text-[11px] font-semibold">
                              <AlertCircle className="w-3 h-3" />
                              {prop.statusNote}
                            </span>
                          )}
                          {prop.driveLink && (
                            <a
                              href={prop.driveLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-[#EAF3FA] hover:bg-[#D4E8F8] text-[#043975] border border-[#C9D3DF] rounded-lg transition-colors"
                              title="Buka Dokumen Google Drive di tab baru"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Info */}
        <div className="p-4 bg-[#F8FAFC] border-t border-[#C9D3DF] flex flex-col sm:flex-row items-center justify-between text-xs text-[#52647A] gap-2">
          <span>
            Menampilkan <strong>{filteredProposals.length}</strong> dari total <strong>{items.length}</strong> usulan proposal hibah.
          </span>
          {activePeriode && <span className="text-[11px]">{activePeriode}</span>}
        </div>
      </div>

      {/* Modal Pemeriksaan Kelengkapan Berkas */}
      {selectedProposal && (
        <div
          className="fixed inset-0 z-50 bg-[#043975]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] shadow-2xl max-w-[580px] w-full overflow-hidden my-8">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-[#C9D3DF] flex items-center justify-between bg-[#F8FAFC]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E0EEF8] text-[#043975] flex items-center justify-center shrink-0">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#043975]" id="modal-title">
                    Pemeriksaan Kelengkapan Berkas Proposal
                  </h3>
                  <p className="text-[11px] text-[#52647A]">Verifikasi format dokumen dan hak akses berkas usulan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1.5 text-[#52647A] hover:text-[#172B43] hover:bg-[#E4E9F0] rounded-lg transition-colors cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[calc(85vh-130px)] overflow-y-auto">
              {/* Summary Box */}
              <div className="bg-[#EAF3FA] border border-[#A4C8EB] rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#026AA7]">{selectedProposal.kode}</span>
                  <span className="text-[#52647A]">{selectedProposal.prodiNama}</span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-[#043975] leading-snug">
                  {selectedProposal.judul}
                </h4>
                <div className="text-[11px] text-[#52647A]">
                  Pengusul: <strong className="text-[#172B43]">{selectedProposal.pengusulNama}</strong> (NIDN {selectedProposal.pengusulNidn}) · Plafon: <strong>{selectedProposal.pagu}</strong>
                </div>
                <div className="pt-2 border-t border-[#A4C8EB]/60 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#52647A]">
                    Tautan Google Drive:
                  </span>
                  <a
                    href={selectedProposal.driveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-[#F8FAFC] text-[#043975] text-[11px] font-semibold rounded-lg border border-[#C9D3DF] shadow-2xs transition-all"
                  >
                    <span>Buka Tautan Drive</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Catatan Admin / Keterangan Revisi */}
              <div className="space-y-1">
                <label htmlFor="input-catatan" className="text-xs font-bold text-[#172B43] block">
                  Catatan Admin / Keterangan Revisi:
                </label>
                <textarea
                  id="input-catatan"
                  rows={3}
                  value={catatanAdmin}
                  onChange={(e) => setCatatanAdmin(e.target.value)}
                  placeholder="Tuliskan catatan verifikasi atau keterangan revisi jika ada berkas yang kurang lengkap..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs sm:text-sm text-[#172B43] placeholder-[#52647A] focus:outline-none focus:ring-2 focus:ring-[#0384D6] focus:bg-white transition-all resize-y"
                  suppressHydrationWarning
                />
                <p className="text-[11px] text-[#52647A]">
                  Periksa kelengkapan berkas dan tautan Google Drive. Setujui untuk meneruskan ke Kaprodi untuk verifikasi keilmuan, atau minta revisi ke Dosen jika ada kekurangan berkas.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#C9D3DF] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 bg-white hover:bg-[#F1F5F9] text-[#172B43] border border-[#C9D3DF] text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Tutup
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRevision}
                  className="flex-1 sm:flex-none px-4 py-2 bg-white hover:bg-[#FDEDEA] text-[#B42318] border border-[#F7B5A9] text-xs font-semibold rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Minta Revisi ke Dosen</span>
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  className="flex-1 sm:flex-none px-4 py-2 bg-[#176443] hover:bg-[#114b32] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Setujui & Teruskan ke Kaprodi</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
