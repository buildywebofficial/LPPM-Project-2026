"use client";

import * as React from "react";
import {
  Search,
  Users,
  AlertTriangle,
  Info,
  Calendar,
  ExternalLink,
  CheckCircle2,
  X,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { ModernDatePicker } from "@/components/shared/DatePicker";
import {
  REVIEWER_LIST,
  type ProposalPenugasan,
  type ReviewerOption,
} from "@/lib/data/admin-penugasan-data";

const PETA_SKEMA: Record<string, string> = {
  PENELITIAN: "Penelitian Dosen Pemula (PDP)",
  PENGABDIAN: "Pengabdian kepada Masyarakat (PKM)",
  KKN: "Kuliah Kerja Nyata (KKN)",
};

export function AdminPenugasanView() {
  const [proposals, setProposals] = React.useState<ProposalPenugasan[]>(
    []
  );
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

  // Data asli: penugasan reviewer per proposal (/api/penugasan, ADMIN).
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const [r, rList] = await Promise.all([
          fetch("/api/penugasan", { credentials: "include" }),
          fetch("/api/proposal?per=100", { credentials: "include" }),
        ]);
        const [b, bList] = await Promise.all([
          r.json().catch(() => null),
          rList.json().catch(() => null),
        ]);
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !Array.isArray(b.data?.penugasan) || !rList.ok) {
          setErrorMsg(b?.detail ?? bList?.detail ?? `Gagal memuat data penugasan (HTTP ${r.status}).`);
          return;
        }
        const rows = b.data.penugasan as Array<Record<string, any>>;

        // group per proposal
        const perProp = new Map<string, { p: Record<string, any>; revs: Record<number, string> }>();
        for (const row of rows) {
          const p = row.proposal;
          if (!p) continue;
          if (!perProp.has(p.id)) perProp.set(p.id, { p, revs: {} });
          const slot = perProp.get(p.id)!;
          slot.revs[row.urutanReviewer] = row.reviewer?.nama ?? "—";
        }
        // proposal tanpa penugasan pun ikut tampil (status "Belum Ditugaskan")
        const semua = (bList?.data?.proposals ?? []) as Array<Record<string, any>>;

        // Hanya tampilkan proposal yang sudah lolos verifikasi Kaprodi & Admin (tahap review ke atas)
        const STATUS_TAHAP_REVIEW = new Set([
          "MENUNGGU_REVIEW",
          "PERLU_KEPUTUSAN",
          "MENUNGGU_SK_ST",
          "LOLOS",
          "SELESAI",
        ]);
        const daftar: ProposalPenugasan[] = semua
          .filter((p) => STATUS_TAHAP_REVIEW.has(String(p.status ?? "")))
          .map((p) => {
            const g = perProp.get(p.id);
            const rev1 = g?.revs?.[1];
            const rev2 = g?.revs?.[2];
            const ditugaskan = !!(rev1 || rev2);
            const ang = p.anggaran ? Number(p.anggaran) : 0;
            const rawStatus = String(p.status ?? "");
            const ft = (p.fieldTambahan && typeof p.fieldTambahan === "object" ? p.fieldTambahan : {}) as Record<string, any>;
            const penugasanMeta = (ft.penugasan && typeof ft.penugasan === "object" ? ft.penugasan : {}) as Record<string, any>;
            return {
              id: p.id,
              kode: String(p.id).slice(0, 8).toUpperCase(),
              skema: PETA_SKEMA[p.jenis] ?? p.jenis ?? "—",
              pagu: ang ? `Rp${ang.toLocaleString("id-ID")}` : "—",
              judul: p.judul ?? "",
              pengusulNama: p.dosen?.nama ?? p.pengusulNama ?? "—",
              pengusulNidn: p.dosen?.nidn ?? p.pengusulNidn ?? "—",
              prodi: p.programStudi?.nama ?? "—",
              prodiKode: p.programStudi?.kode ?? "",
              bidangFokus: p.jenis ?? "—",
              statusAlokasi: ditugaskan ? "Sudah Ditugaskan" : "Belum Ditugaskan",
              statusNote:
                rawStatus === "MENUNGGU_REVIEW"
                  ? ditugaskan
                    ? `${[rev1, rev2].filter(Boolean).length} reviewer ditugaskan`
                    : "Menunggu penugasan reviewer"
                  : `Tahap review selesai (${rawStatus.replaceAll("_", " ")})`,
              disetujuiKaprodiInfo: rawStatus.replaceAll("_", " "),
              reviewer1: rev1,
              reviewer2: rev2,
              deadline: penugasanMeta.deadline || undefined,
              catatanKhusus: penugasanMeta.instruksi || undefined,
              dokumenLink: ft["Tautan Drive"] || undefined,
            };
          });
        if (!batal) setProposals(daftar);
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);
  const [keyword, setKeyword] = React.useState("");
  const [filterSkema, setFilterSkema] = React.useState("all");
  const [filterProdi, setFilterProdi] = React.useState("all");
  const [filterStatus, setFilterStatus] = React.useState("all");
  const [reviewerList, setReviewerList] = React.useState<typeof REVIEWER_LIST>([]);

  // Daftar reviewer = akun ber-role REVIEWER di database.
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/akun?per=100");
        const b = await r.json();
        if (batal || b?.status !== "success") return;
        setReviewerList((b.data?.pengguna ?? [])
          .filter((u: any) => Array.isArray(u.roles) && u.roles.includes("REVIEWER"))
          .map((u: any) => ({
            id: u.id,
            nama: u.nama,
            nidn: u.nidn,
            bidangKeahlian: "Bidang belum diisi",
            tipe: "Internal" as const,
            bebanAktif: 0,
          })));
      } catch { /* tetap kosong */ }
    })();
    return () => { batal = true; };
  }, []);

  // Modal State (hindari new Date() saat SSR agar tidak memicu React #418)
  const [selectedProp, setSelectedProp] = React.useState<ProposalPenugasan | null>(null);
  const [rev1, setRev1] = React.useState("");
  const [rev2, setRev2] = React.useState("");
  const [deadline, setDeadline] = React.useState("");
  const [catatan, setCatatan] = React.useState("");

  const handleOpenModal = (prop: ProposalPenugasan) => {
    setSelectedProp(prop);
    setRev1(prop.reviewer1 || "");
    setRev2(prop.reviewer2 || "");
    setDeadline(prop.deadline || new Date().toISOString().slice(0, 10));
    setCatatan(prop.catatanKhusus || "");
  };

  const handleCloseModal = () => {
    setSelectedProp(null);
  };

  // Validation: Conflict of Interest
  const conflictMessage = React.useMemo(() => {
    if (!selectedProp) return null;
    if (rev1 && rev2 && rev1 === rev2) {
      return "Reviewer 1 dan Reviewer 2 tidak boleh orang yang sama!";
    }
    if (
      (rev1 && selectedProp.pengusulNama.includes(rev1)) ||
      (rev2 && selectedProp.pengusulNama.includes(rev2))
    ) {
      return "Reviewer tidak boleh sama dengan Dosen Pengusul usulan ini (Benturan Kepentingan)!";
    }
    return null;
  }, [selectedProp, rev1, rev2]);

  const canSubmit = rev1 && rev2 && !conflictMessage;

  const handleSaveAssignment = async () => {
    if (!selectedProp || !canSubmit) return;

    const r1 = reviewerList.find((r) => r.nama === rev1);
    const r2 = reviewerList.find((r) => r.nama === rev2);
    if (!r1?.nidn || !r2?.nidn) {
      toast.error("Data Reviewer Tidak Lengkap", {
        description: "NIDN Reviewer 1 atau Reviewer 2 tidak ditemukan.",
      });
      return;
    }

    try {
      const res = await fetch(`/api/proposal/${selectedProp.id}/reviewer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          reviewer: [
            { nidn: r1.nidn, urutanReviewer: 1 },
            { nidn: r2.nidn, urutanReviewer: 2 },
          ],
          deadline: deadline || undefined,
          instruksi: catatan.trim() || undefined,
        }),
      });
      const body = await res.json();
      if (body?.status !== "success") {
        toast.error("Penugasan Reviewer Gagal", {
          description: body?.detail ?? `Status ${res.status}`,
        });
        return;
      }

      setProposals((prev) =>
        prev.map((item) =>
          item.id === selectedProp.id
            ? {
                ...item,
                statusAlokasi: "Sudah Ditugaskan",
                statusNote: "Dalam Evaluasi",
                reviewer1: rev1,
                reviewer2: rev2,
                deadline: deadline,
                catatanKhusus: catatan,
              }
            : item
        )
      );

      toast.success("Penugasan Reviewer Berhasil Diterbitkan", {
        description: `Usulan ${selectedProp.kode} telah dialokasikan ke ${rev1} dan ${rev2} di database.`,
      });
      handleCloseModal();
    } catch {
      toast.error("Koneksi Gagal", { description: "Tidak dapat terhubung ke server LPPM." });
    }
  };

  // Filtered proposals
  const filteredProposals = React.useMemo(() => {
    return proposals.filter((p) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const matchKode = p.kode.toLowerCase().includes(q);
        const matchJudul = p.judul.toLowerCase().includes(q);
        const matchPengusul = p.pengusulNama.toLowerCase().includes(q);
        const matchFokus = p.bidangFokus.toLowerCase().includes(q);
        if (!matchKode && !matchJudul && !matchPengusul && !matchFokus) return false;
      }
      if (filterSkema !== "all" && p.skema !== filterSkema) return false;
      if (filterProdi !== "all" && p.prodiKode !== filterProdi) return false;
      if (filterStatus !== "all" && p.statusAlokasi !== filterStatus) return false;

      return true;
    });
  }, [proposals, keyword, filterSkema, filterProdi, filterStatus]);

  // Dynamic KPI Stats
  const stats = React.useMemo(() => {
    const siap = proposals.filter((p) => p.statusAlokasi === "Belum Ditugaskan").length;
    const sedang = proposals.filter((p) => p.statusAlokasi === "Sudah Ditugaskan").length;
    const sampleDl = deadline || proposals.find((p) => p.deadline)?.deadline || "";
    const parsedDl = sampleDl ? new Date(sampleDl) : null;
    const deadlineText =
      parsedDl && !Number.isNaN(parsedDl.getTime())
        ? parsedDl.toLocaleDateString("id-ID", {
            day: "numeric", month: "short", year: "numeric",
          })
        : "7 Hari Kalender";
    return {
      siap,
      sedang,
      totalReviewer: reviewerList.length,
      deadlineText,
    };
  }, [proposals, reviewerList, deadline]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#043975] tracking-tight">
          Penugasan Reviewer Usulan Proposal
        </h1>
        <p className="text-xs sm:text-sm text-[#52647A] mt-1">
          Alokasikan dua reviewer independen yang relevan dengan bidang kepakaran untuk proposal yang telah disetujui Kaprodi.
        </p>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-4 sm:p-5 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
            Siap Ditugaskan
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#043975] block mt-1" id="statSiapTugaskan">
            {stats.siap}
          </span>
          <span className="text-[11px] text-[#52647A] block mt-0.5">
            Disetujui Kaprodi TI & SI
          </span>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-4 sm:p-5 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
            Sedang Dinilai (Review)
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#026AA7] block mt-1" id="statSedangReview">
            {stats.sedang}
          </span>
          <span className="text-[11px] text-[#52647A] block mt-0.5">
            {stats.sedang * 2} tugas aktif di reviewer
          </span>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-4 sm:p-5 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
            Reviewer Terdaftar
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#172B43] block mt-1">
            {stats.totalReviewer}
          </span>
          <span className="text-[11px] text-[#52647A] block mt-0.5">
            {stats.totalReviewer > 0
              ? `${stats.totalReviewer} Reviewer Aktif di Sistem`
              : "Belum ada reviewer terdaftar"}
          </span>
        </div>

        {/* Card 4 */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-4 sm:p-5 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] block">
            Batas Waktu Penilaian
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-[#176443] block mt-1">
            {stats.deadlineText}
          </span>
          <span className="text-[11px] text-[#52647A] block mt-0.5">
            7 hari kalender siklus review
          </span>
        </div>
      </div>

      {/* Notice Box: SOP Alokasi Reviewer Independen */}
      <div className="bg-[#E0EEF8] border border-[#A4C8EB] rounded-2xl p-4 flex items-start gap-3 shadow-2xs">
        <Info className="w-5 h-5 text-[#043975] shrink-0 mt-0.5" />
        <div className="text-xs text-[#043975] leading-relaxed">
          <strong className="font-bold">Standar Operasional Penugasan Reviewer:</strong> Berdasarkan Panduan Hibah LPPM 2026 Bab IV, setiap usulan wajib dinilai secara independen (<em>double-blind rubric review</em>) oleh 2 orang penilai. Reviewer tidak diperbolehkan memiliki benturan kepentingan (<em>conflict of interest</em>), seperti menjadi tim pengusul atau satu kelompok riset langsung.
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#52647A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="searchInput"
            type="text"
            aria-label="Cari judul, pengusul, bidang fokus, atau kode usulan"
            placeholder="Cari judul, pengusul, bidang fokus, atau ID usulan..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs sm:text-sm text-[#172B43] placeholder-[#52647A] focus:outline-none focus:ring-2 focus:ring-[#0384D6] focus:bg-white transition-all"
            suppressHydrationWarning
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Skema */}
          <select
            id="filterSkema"
            aria-label="Filter Skema Proposal"
            value={filterSkema}
            onChange={(e) => setFilterSkema(e.target.value)}
            className="px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs sm:text-sm text-[#172B43] font-medium focus:outline-none focus:ring-2 focus:ring-[#0384D6] transition-all cursor-pointer"
          >
            <option value="all">Semua Skema</option>
            <option value="PDP">Penelitian Dosen Pemula (PDP)</option>
            <option value="PKM">Pengabdian Kepada Masyarakat (PKM)</option>
          </select>

          {/* Prodi */}
          <select
            id="filterProdi"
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

          {/* Status */}
          <select
            id="filterStatus"
            aria-label="Filter Status Penugasan Reviewer"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs sm:text-sm text-[#172B43] font-medium focus:outline-none focus:ring-2 focus:ring-[#0384D6] transition-all cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="Belum Ditugaskan">Belum Ditugaskan ({stats.siap})</option>
            <option value="Sudah Ditugaskan">Sudah Ditugaskan ({stats.sedang})</option>
          </select>
        </div>
      </div>

      {/* Tabel Antrean Penugasan */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse" id="proposalsTable">
            <thead>
              <tr className="border-b border-[#C9D3DF] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
                <th className="py-3.5 px-4 sm:px-5 w-[140px]">Kode & Pagu</th>
                <th className="py-3.5 px-4 sm:px-5">Usulan & Tim Pengusul</th>
                <th className="py-3.5 px-4 sm:px-5 w-[170px]">Status Alokasi</th>
                <th className="py-3.5 px-4 sm:px-5 w-[270px]">Reviewer Ditugaskan</th>
                <th className="py-3.5 px-4 sm:px-5 w-[120px]">Batas Waktu</th>
                <th className="py-3.5 px-4 sm:px-5 w-[150px] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#52647A] text-xs">
                    Memuat antrean penugasan reviewer...
                  </td>
                </tr>
              ) : errorMsg ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs">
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
                  <td colSpan={6} className="py-12 text-center text-[#52647A]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Search className="w-8 h-8 text-[#C9D3DF]" />
                      <p className="font-semibold text-sm">
                        {proposals.length === 0
                          ? "Belum ada usulan yang siap ditugaskan ke reviewer"
                          : "Tidak ada usulan yang cocok"}
                      </p>
                      {proposals.length > 0 && (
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
                  const isAssigned = prop.statusAlokasi === "Sudah Ditugaskan";

                  return (
                    <tr
                      key={prop.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                      id={`row-${prop.kode}`}
                    >
                      <td className="py-4 px-4 sm:px-5 align-top">
                        <div className="font-bold text-[#043975]">{prop.kode}</div>
                        <div className="text-[11px] text-[#52647A] mt-0.5">
                          {prop.skema} · {prop.pagu}
                        </div>
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top">
                        <div className="font-bold text-[#043975] leading-snug">
                          {prop.judul}
                        </div>
                        <div className="text-xs text-[#52647A] mt-1">
                          Pengusul: <strong className="text-[#172B43]">{prop.pengusulNama}</strong> · NIDN {prop.pengusulNidn} · {prop.prodi}
                        </div>
                        <div className="text-[11px] text-[#52647A] mt-1">
                          Bidang: <strong className="text-[#172B43]">{prop.bidangFokus}</strong> · {prop.disetujuiKaprodiInfo}
                        </div>
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top">
                        {isAssigned ? (
                          <div>
                            <span className="text-xs font-bold text-[#176443] block">
                              SUDAH DITUGASKAN
                            </span>
                            <span className="text-[11px] text-[#52647A]">
                              {prop.statusNote}
                            </span>
                          </div>
                        ) : (
                          <div>
                            <span className="text-xs font-bold text-[#854D0E] block">
                              BELUM DITUGASKAN
                            </span>
                            <span className="text-[11px] text-[#52647A]">
                              {prop.statusNote}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top">
                        {isAssigned && prop.reviewer1 && prop.reviewer2 ? (
                          <div className="text-xs space-y-1">
                            <div>
                              <strong className="text-[#043975]">1.</strong> {prop.reviewer1}
                            </div>
                            <div>
                              <strong className="text-[#043975]">2.</strong> {prop.reviewer2}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#52647A] italic">
                            Belum ditentukan
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top">
                        <span className="text-xs font-medium text-[#172B43]">
                          {prop.deadline || "-"}
                        </span>
                      </td>

                      <td className="py-4 px-4 sm:px-5 align-top text-right">
                        {prop.disetujuiKaprodiInfo === "MENUNGGU REVIEW" ? (
                          <button
                            type="button"
                            onClick={() => handleOpenModal(prop)}
                            className={
                              isAssigned
                                ? "px-3.5 py-1.5 bg-[#EAF3FA] hover:bg-[#D4E8F8] text-[#043975] text-xs font-semibold rounded-lg border border-[#C9D3DF] transition-all cursor-pointer"
                                : "px-3.5 py-1.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg shadow-2xs transition-all cursor-pointer"
                            }
                          >
                            {isAssigned ? "Ubah Reviewer" : "Tugaskan Reviewer"}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            {prop.disetujuiKaprodiInfo}
                          </span>
                        )}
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
            Menampilkan <strong>{filteredProposals.length}</strong> dari total <strong>{proposals.length}</strong> usulan proposal hibah.
          </span>
          {activePeriode && <span className="text-[11px]">{activePeriode}</span>}
        </div>
      </div>

      {/* Modal Penugasan Reviewer */}
      {selectedProp && (
        <div
          className="fixed inset-0 z-50 bg-[#043975]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalProposalId"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] shadow-2xl max-w-[620px] w-full overflow-hidden my-8">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-[#C9D3DF] flex items-center justify-between bg-[#F8FAFC]">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#043975]" id="modalProposalId">
                  Penugasan Reviewer Usulan: {selectedProp.kode}
                </h3>
                <p className="text-[11px] text-[#52647A]">
                  Tentukan 2 penilai independen dan batas waktu pengisian rubrik
                </p>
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
              {/* Target Summary */}
              <div className="bg-[#EAF3FA] border border-[#A4C8EB] rounded-xl p-3.5 space-y-2">
                <h4 className="text-xs sm:text-sm font-bold text-[#043975] leading-snug">
                  {selectedProp.judul}
                </h4>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#52647A]">
                  <div>
                    Ketua: <strong className="text-[#172B43]">{selectedProp.pengusulNama}</strong>
                  </div>
                  <div>
                    Prodi: <strong className="text-[#172B43]">{selectedProp.prodi}</strong>
                  </div>
                  <div>
                    Bidang: <strong className="text-[#172B43]">{selectedProp.bidangFokus}</strong>
                  </div>
                  <div>
                    Dana: <strong className="text-[#176443]">{selectedProp.pagu}</strong>
                  </div>
                </div>
              </div>

              {/* Form Selection 2 Reviewer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Reviewer 1 */}
                <div className="space-y-1">
                  <label htmlFor="selectReviewer1" className="text-xs font-bold text-[#172B43] block">
                    Reviewer 1 (Penilai Utama) <span className="text-[#B42318]">*</span>
                  </label>
                  <p className="text-[11px] text-[#52647A]">Pakar di bidang keahlian terkait</p>
                  <select
                    id="selectReviewer1"
                    value={rev1}
                    onChange={(e) => setRev1(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs text-[#172B43] font-medium focus:outline-none focus:ring-2 focus:ring-[#0384D6] transition-all cursor-pointer"
                  >
                    <option value="">-- Pilih Reviewer 1 --</option>
                    {reviewerList.map((r) => (
                      <option key={r.id} value={r.nama}>
                        {r.nama} [{r.bidangKeahlian} - Beban: {r.bebanAktif}]
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reviewer 2 */}
                <div className="space-y-1">
                  <label htmlFor="selectReviewer2" className="text-xs font-bold text-[#172B43] block">
                    Reviewer 2 (Penilai Pendamping) <span className="text-[#B42318]">*</span>
                  </label>
                  <p className="text-[11px] text-[#52647A]">Reviewer independen & berbeda</p>
                  <select
                    id="selectReviewer2"
                    value={rev2}
                    onChange={(e) => setRev2(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs text-[#172B43] font-medium focus:outline-none focus:ring-2 focus:ring-[#0384D6] transition-all cursor-pointer"
                  >
                    <option value="">-- Pilih Reviewer 2 --</option>
                    {reviewerList.map((r) => (
                      <option key={r.id} value={r.nama}>
                        {r.nama} [{r.bidangKeahlian} - Beban: {r.bebanAktif}]
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Conflict Alert Box */}
              {conflictMessage && (
                <div className="bg-[#FDEDEA] border border-[#F7B5A9] rounded-xl p-3 flex items-start gap-2.5 text-[#B42318] text-xs">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-semibold">{conflictMessage}</span>
                </div>
              )}

              {/* Deadline & Link Dokumen */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label htmlFor="inputDeadline" className="text-xs font-bold text-[#172B43] block">
                    Batas Waktu Penilaian (Deadline) <span className="text-[#B42318]">*</span>
                  </label>
                  <p className="text-[11px] text-[#52647A]">Standar siklus penilaian adalah 7 hari</p>
                  <ModernDatePicker
                    id="inputDeadline"
                    value={deadline}
                    onChange={setDeadline}
                    showQuickWeek
                    placeholder="Pilih batas waktu penilaian..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#172B43] block">
                    Tautan Dokumen Proposal
                  </label>
                  <p className="text-[11px] text-[#52647A]">Pastikan naskah dapat diakses reviewer</p>
                  <div className="flex gap-2 pt-0.5">
                    {selectedProp.dokumenLink ? (
                      <a
                        href={selectedProp.dokumenLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#F8FAFC] hover:bg-[#EAF3FA] text-[#043975] border border-[#C9D3DF] text-[11px] font-semibold rounded-xl transition-colors"
                      >
                        <span>Naskah Proposal (PDF)</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#F8FAFC] text-[#64748B] border border-[#E4E9F0] text-[11px] font-semibold rounded-xl">
                        Belum ada tautan dokumen
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Catatan Khusus */}
              <div className="space-y-1">
                <label htmlFor="inputCatatan" className="text-xs font-bold text-[#172B43] block">
                  Instruksi Khusus LPPM (Opsional)
                </label>
                <textarea
                  id="inputCatatan"
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Contoh: Mohon perhatikan matriks pengujian akurasi pada Bab 3 naskah usulan."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#C9D3DF] rounded-xl text-xs text-[#172B43] placeholder-[#52647A] focus:outline-none focus:ring-2 focus:ring-[#0384D6] focus:bg-white transition-all resize-y"
                  suppressHydrationWarning
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#C9D3DF] flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 bg-white hover:bg-[#F1F5F9] text-[#172B43] border border-[#C9D3DF] text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                id="btnSubmitAssign"
                disabled={!canSubmit}
                onClick={handleSaveAssignment}
                className={
                  canSubmit
                    ? "px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                    : "px-4 py-2 bg-[#CBD5E1] text-[#64748B] text-xs font-bold rounded-xl cursor-not-allowed inline-flex items-center gap-1.5"
                }
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Simpan & Terbitkan Penugasan</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
