"use client";

import * as React from "react";
import Link from "next/link";
import {
  Printer,
  Search,
  Eye,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  BarChart2,
} from "lucide-react";
import {
  KETUA_REKAP_KPI,
  KETUA_PRODI_MATRIX,
  KETUA_PROPOSALS_LIST,
  type KetuaProposalDetail,
  type KetuaProdiMatrixRow,
} from "@/lib/data/ketua-rekap-data";

function tahun(iso?: string | null): string {
  if (!iso) return "—";
  try { return String(new Date(iso).getFullYear()); } catch { return "—"; }
}

function rupiah(n: number): string {
  return `Rp ${n.toLocaleString("id-ID")}`;
}

const PETA_STATUS: Record<string, { status: "didanai" | "proses" | "ditolak"; label: string }> = {
  LOLOS: { status: "didanai", label: "Didanai" },
  SELESAI: { status: "didanai", label: "Selesai" },
  DITERIMA_KAPRODI: { status: "proses", label: "Dalam Proses" },
  DITOLAK: { status: "ditolak", label: "Ditolak" },
};

export function KetuaRekapView() {
  const [filterYear, setFilterYear] = React.useState("2026");
  const [filterProdi, setFilterProdi] = React.useState("all");
  const [filterSchema, setFilterSchema] = React.useState("all");
  const [filterStatus, setFilterStatus] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const [kpi, setKpi] = React.useState(KETUA_REKAP_KPI);
  const [matrix, setMatrix] = React.useState(KETUA_PRODI_MATRIX);
  const [daftar, setDaftar] = React.useState<KetuaProposalDetail[]>(KETUA_PROPOSALS_LIST);

  const [rawProps, setRawProps] = React.useState<Array<{
    id: string; judul?: string; abstrak?: string | null; jenis?: string; status?: string;
    anggaran?: number | string | null; createdAt?: string;
    dosen?: { nama?: string; nidn?: string }; programStudi?: { kode?: string; nama?: string };
    reviews?: Array<{ urutanReviewer?: number; skor?: number | null; rekomendasi?: string | null }>;
  }>>([]);

  // Data asli dari backend
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100");
        const b = await r.json();
        if (batal || b?.status !== "success" || !Array.isArray(b.data?.proposals)) return;
        setRawProps(b.data.proposals);
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);

  // Hitung daftar, KPI, dan matriks secara dinamis mengikuti filterYear
  React.useEffect(() => {
    const list: KetuaProposalDetail[] = rawProps.map((p) => {
      const putusan = PETA_STATUS[p.status ?? ""];
      const st = putusan ?? { status: "proses" as const, label: (p.status ?? "Dalam Proses").replaceAll("_", " ") };
      const skema = p.jenis === "PENGABDIAN" ? "Pengabdian" as const
        : p.jenis === "KKN" ? "KKN" as const : "Penelitian" as const;
      const ang = p.anggaran ? Number(p.anggaran) : 0;
      const revs = Array.isArray(p.reviews) ? p.reviews : [];
      const skorList = revs
        .map((r) => (r.skor != null && Number.isFinite(Number(r.skor)) ? Number(r.skor) : null))
        .filter((n): n is number => n !== null);
      const avgSkor = skorList.length > 0
        ? (skorList.reduce((a, b) => a + b, 0) / skorList.length)
        : null;
      const scoreStr = avgSkor !== null
        ? (Number.isInteger(avgSkor) ? String(avgSkor) : avgSkor.toFixed(1))
        : "—";
      const scoreDetailStr = revs
        .filter((r) => r.skor != null)
        .map((r) => `R${r.urutanReviewer ?? "?"}: ${r.skor}`)
        .join(" · ");
      return {
        id: p.id,
        year: tahun(p.createdAt),
        prodi: (p.programStudi?.kode ?? "TI") as "TI" | "MI",
        prodiName: p.programStudi?.nama ?? "—",
        schema: skema,
        judul: p.judul ?? "",
        ketua: p.dosen?.nama ?? "—",
        nidn: p.dosen?.nidn ?? "—",
        score: scoreStr,
        scoreDetail: scoreDetailStr,
        pagu: ang > 0 ? rupiah(ang) : "—",
        status: st.status,
        statusLabel: st.label,
        abstract: p.abstrak ?? "—",
      };
    });
    setDaftar(list);

    const props = filterYear === "all" ? rawProps : rawProps.filter((p) => tahun(p.createdAt) === filterYear);
    const filteredByYear = filterYear === "all" ? list : list.filter((x) => x.year === filterYear);
    const lolos = filteredByYear.filter((x) => x.status === "didanai").length;
    const ditolak = filteredByYear.filter((x) => x.status === "ditolak").length;
    const totalDana = props.reduce((a, p) => a + (p.anggaran ? Number(p.anggaran) : 0), 0);
    const dosenUnik = new Set(props.map((p) => p.dosen?.nidn || p.dosen?.nama).filter(Boolean));
    setKpi({
      totalUsulan: filteredByYear.length,
      lolos,
      kelulusanRate: filteredByYear.length ? `${((lolos / filteredByYear.length) * 100).toFixed(1)}%` : "0%",
      dosen: dosenUnik.size,
      totalDana: rupiah(totalDana),
      serapanRate: totalDana ? "100%" : "0%",
    });

    const prodis = [...new Set(filteredByYear.map((x) => x.prodiName))];
    const rows: KetuaProdiMatrixRow[] = prodis.map((nama) => {
      const subset = filteredByYear.filter((x) => x.prodiName === nama);
      const l = subset.filter((x) => x.status === "didanai").length;
      const d = subset.filter((x) => x.status === "ditolak").length;
      const dalam = subset.filter((x) => x.status === "proses").length;
      const dana = props
        .filter((p) => (p.programStudi?.nama ?? "—") === nama)
        .reduce((a, p) => a + (p.anggaran ? Number(p.anggaran) : 0), 0);
      return {
        prodi: nama,
        usulanMasuk: subset.length,
        lolos: l,
        dalamPenilaian: dalam,
        tidakLolos: d,
        kelulusan: subset.length ? `${((l / subset.length) * 100).toFixed(1)}%` : "0%",
        totalDana: rupiah(dana),
        targetSinta: "—",
        targetHki: "—",
      };
    });
    rows.push({
      prodi: "TOTAL",
      usulanMasuk: filteredByYear.length,
      lolos,
      dalamPenilaian: filteredByYear.filter((x) => x.status === "proses").length,
      tidakLolos: ditolak,
      kelulusan: filteredByYear.length ? `${((lolos / filteredByYear.length) * 100).toFixed(1)}%` : "0%",
      totalDana: rupiah(totalDana),
      targetSinta: "—",
      targetHki: "—",
      isTotal: true,
    });
    setMatrix(rows);
  }, [rawProps, filterYear]);

  const [activeModalProposal, setActiveModalProposal] =
    React.useState<KetuaProposalDetail | null>(null);

  // Filtered proposals
  const filteredProposals = React.useMemo(() => {
    return daftar.filter((item) => {
      if (filterYear !== "all" && item.year !== filterYear) return false;
      if (filterProdi !== "all" && item.prodi !== filterProdi) return false;
      if (filterSchema !== "all" && item.schema !== filterSchema) return false;
      if (filterStatus !== "all" && item.status !== filterStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.judul.toLowerCase().includes(q);
        const matchKetua = item.ketua.toLowerCase().includes(q);
        const matchId = item.id.toLowerCase().includes(q);
        if (!matchTitle && !matchKetua && !matchId) return false;
      }
      return true;
    });
  }, [daftar, filterYear, filterProdi, filterSchema, filterStatus, searchQuery]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-6 pb-20 font-montserrat max-w-[1240px] mx-auto w-full">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#52647A] mb-1">
            <Link href="/ketua" className="hover:text-[#043975] transition-colors">
              Ruang Ketua LPPM
            </Link>
            <span>/</span>
            <span className="text-[#043975]">Rekapitulasi Usulan</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
            Rekapitulasi Usulan Riset & Abdimas
          </h1>
          <p className="text-[13px] text-[#52647A] mt-0.5 max-w-3xl">
            Pemantauan komparasi capaian usulan proposal, tingkat kelulusan seleksi, dan sebaran pagu pendanaan antar program studi serta skema hibah internal di STIKOM PGRI Banyuwangi.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0 shadow-xs"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Rekapitulasi</span>
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Total Usulan Masuk
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172B43] my-1">
            {kpi.totalUsulan}
          </div>
          <span className="text-[11px] text-[#64748B]">
            {filterYear === "all" ? "Seluruh periode tercatat" : `Periode T.A. ${filterYear}`}
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Lolos / Didanai
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#176443] my-1">
            {kpi.lolos}
          </div>
          <span className="text-[11px] text-[#176443] font-semibold">
            {kpi.kelulusanRate} Tingkat Kelulusan
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Dosen Partisipasi
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#0384D6] my-1">
            {kpi.dosen}
          </div>
          <span className="text-[11px] text-[#64748B]">Ketua pengusul aktif tercatat</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Total Dana Terserap
          </span>
          <div className="text-xl sm:text-2xl font-extrabold text-[#172B43] my-1">
            {kpi.totalDana}
          </div>
          <span className="text-[11px] text-[#176443] font-semibold">
            Akumulasi pagu usulan terdaftar
          </span>
        </div>
      </div>

      {/* Filter Panel Interaktif */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-2xs bg-[#F8FAFC]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-bold text-[#52647A]">Tahun:</label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
            >
              <option value="2026">T.A. 2026</option>
              <option value="2025">T.A. 2025</option>
              <option value="2024">T.A. 2024</option>
              <option value="all">Semua Tahun</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label className="text-xs font-bold text-[#52647A]">Prodi:</label>
            <select
              value={filterProdi}
              onChange={(e) => setFilterProdi(e.target.value)}
              className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
            >
              <option value="all">Semua Prodi</option>
              <option value="TI">S1 Teknik Informatika</option>
              <option value="MI">D3 Manajemen Informatika</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label className="text-xs font-bold text-[#52647A]">Kegiatan:</label>
            <select
              value={filterSchema}
              onChange={(e) => setFilterSchema(e.target.value)}
              className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
            >
              <option value="all">Semua Kegiatan</option>
              <option value="Penelitian">Penelitian</option>
              <option value="Pengabdian">Pengabdian</option>
              <option value="KKN">KKN</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label className="text-xs font-bold text-[#52647A]">Status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
            >
              <option value="all">Semua Status</option>
              <option value="didanai">Lolos / Didanai</option>
              <option value="proses">Dalam Penilaian</option>
              <option value="ditolak">Tidak Lolos</option>
            </select>
          </div>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau nama dosen pengusul..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] placeholder-[#94A3B8] outline-none focus:border-[#0384D6]"
          />
        </div>
      </div>

      {/* Matriks Komparasi Capaian Antar Program Studi */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E4E9F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-[#043975]">
              Matriks Komparasi Capaian Antar Program Studi
            </h2>
            <p className="text-xs text-[#52647A] mt-0.5">
              Perbandingan kinerja usulan, kelulusan reviewer, alokasi dana hibah, dan target luaran
            </p>
          </div>
          <span className="text-xs text-[#52647A] font-semibold bg-slate-100 px-2.5 py-1 rounded-md">
            Semester Genap 2025/2026
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4E9F0] bg-[#F8FAFC] text-[#52647A] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Program Studi</th>
                <th className="py-3 px-3">Usulan Masuk</th>
                <th className="py-3 px-3">Lolos Didanai</th>
                <th className="py-3 px-3">Dalam Penilaian</th>
                <th className="py-3 px-3">Tidak Lolos</th>
                <th className="py-3 px-3">Kelulusan</th>
                <th className="py-3 px-3">Total Alokasi Dana</th>
                <th className="py-3 px-3">Target SINTA</th>
                <th className="py-3 px-4">Target HKI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0] text-[#172B43]">
              {matrix.map((row, idx) => (
                <tr
                  key={idx}
                  className={`transition-colors ${
                    row.isTotal ? "bg-[#F8FAFD] font-bold" : "hover:bg-[#F8FAFD]"
                  }`}
                >
                  <td className="py-3 px-4">
                    <strong>{row.prodi}</strong>
                  </td>
                  <td className="py-3 px-3">{row.usulanMasuk} usulan</td>
                  <td className="py-3 px-3 text-[#176443] font-bold">
                    {row.lolos} usulan
                  </td>
                  <td className="py-3 px-3">{row.dalamPenilaian} usulan</td>
                  <td className="py-3 px-3">{row.tidakLolos} usulan</td>
                  <td className="py-3 px-3 font-semibold">{row.kelulusan}</td>
                  <td className="py-3 px-3 font-bold text-[#043975]">
                    {row.totalDana}
                  </td>
                  <td className="py-3 px-3 text-[#52647A]">{row.targetSinta}</td>
                  <td className="py-3 px-4 text-[#52647A]">{row.targetHki}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Rincian Data Usulan Proposal Lengkap */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E4E9F0] flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-bold text-[#043975]">
              Daftar Rincian Usulan Riset & Pengabdian
            </h2>
            <p className="text-xs text-[#52647A] mt-0.5">
              Daftar usulan yang terdaftar pada sistem seleksi hibah internal tahun anggaran aktif
            </p>
          </div>
          <span className="text-xs text-[#52647A] font-semibold">
            Menampilkan <strong>{filteredProposals.length}</strong> dari{" "}
            <strong>{daftar.length}</strong> data
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4E9F0] bg-[#F8FAFC] text-[#52647A] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 w-[50px]">No</th>
                <th className="py-3 px-4 w-[130px]">Kode Usulan</th>
                <th className="py-3 px-4">Judul & Ketua Pengusul</th>
                <th className="py-3 px-4 w-[160px]">Program Studi</th>
                <th className="py-3 px-4 w-[110px]">Jenis Kegiatan</th>
                <th className="py-3 px-4 w-[110px]">Nilai Reviewer</th>
                <th className="py-3 px-4 w-[130px]">Pagu Disetujui</th>
                <th className="py-3 px-4 w-[130px]">Status Seleksi</th>
                <th className="py-3 px-4 w-[80px] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0] text-[#172B43]">
              {filteredProposals.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#52647A]">
                    Tidak ada usulan proposal yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredProposals.map((prop, idx) => (
                  <tr key={prop.id} className="hover:bg-[#F8FAFD] transition-colors">
                    <td className="py-3 px-4 font-semibold text-[#52647A]">{idx + 1}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <strong className="text-[#043975] font-mono text-xs">
                        {prop.id.slice(0, 8).toUpperCase()}
                      </strong>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#172B43] leading-snug">
                        {prop.judul}
                      </div>
                      <div className="text-[11px] text-[#52647A] mt-0.5">
                        Ketua: {prop.ketua} · NIDN {prop.nidn}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#52647A]">{prop.prodiName}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-[#EAF3FA] text-[#043975] border border-[#C9D3DF]">
                        {prop.schema}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-bold text-[#172B43]">
                      {prop.score} <span className="font-normal text-[11px] text-[#64748B]">/ 100</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-bold text-[#043975]">
                      {prop.pagu}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {prop.status === "didanai" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA]">
                          <CheckCircle2 className="w-3 h-3" />
                          Lolos / Didanai
                        </span>
                      ) : prop.status === "proses" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFF5D6] text-[#704B00] border border-[#F5D075]">
                          <Clock className="w-3 h-3" />
                          Dalam Penilaian
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#FDEDEA] text-[#B42318] border border-[#F7B5A9]">
                          <AlertCircle className="w-3 h-3" />
                          Tidak Lolos
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setActiveModalProposal(prop)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#043975] bg-white hover:bg-[#EAF3FA] border border-[#C9D3DF] rounded-md transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Proposal */}
      {activeModalProposal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-xl w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#043975]">
                  Detail Usulan ({activeModalProposal.id})
                </h3>
                <span className="text-[11px] text-[#52647A]">
                  Informasi rekapitulasi penilaian dan alokasi dana pimpinan
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalProposal(null)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="border border-[#E4E9F0] rounded-xl overflow-hidden divide-y divide-[#E4E9F0] text-xs">
              <div className="p-3 bg-[#F8FAFC]">
                <span className="font-semibold text-[#52647A] block mb-1">
                  Judul Proposal
                </span>
                <span className="font-bold text-[#172B43] text-sm leading-snug">
                  {activeModalProposal.judul}
                </span>
              </div>
              <div className="grid grid-cols-2 p-3 gap-3">
                <div>
                  <span className="font-semibold text-[#52647A] block">Ketua Pengusul</span>
                  <span className="font-bold text-[#172B43]">
                    {activeModalProposal.ketua}
                  </span>
                  <span className="text-[11px] text-[#64748B] block">
                    NIDN: {activeModalProposal.nidn}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[#52647A] block">Program Studi</span>
                  <span className="text-[#172B43]">{activeModalProposal.prodiName}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 p-3 gap-3 bg-[#F8FAFC]">
                <div>
                  <span className="font-semibold text-[#52647A] block">Skema / Kegiatan</span>
                  <span className="font-bold text-[#043975]">
                    {activeModalProposal.schema}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[#52647A] block">Pagu Disetujui</span>
                  <span className="font-bold text-[#176443] text-sm">
                    {activeModalProposal.pagu}
                  </span>
                </div>
              </div>
              <div className="p-3">
                <span className="font-semibold text-[#52647A] block mb-1">
                  Evaluasi Reviewer
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-[#172B43] text-base">
                    {activeModalProposal.score}
                  </span>
                  <span className="text-xs text-[#52647A]">
                    ({activeModalProposal.scoreDetail})
                  </span>
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC]">
                <span className="font-semibold text-[#52647A] block mb-1">
                  Abstrak Ringkas Proposal
                </span>
                <p className="text-[#172B43] leading-relaxed">
                  {activeModalProposal.abstract}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#E4E9F0]">
              <button
                type="button"
                onClick={() => setActiveModalProposal(null)}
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

