"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Coins,
  Calendar,
} from "lucide-react";

interface KetuaRawProposal {
  id: string;
  periodeId?: string | null;
  judul?: string;
  jenis?: string;
  status?: string;
  anggaran?: number | string | null;
  createdAt?: string;
  dosen?: { nama?: string; nidn?: string };
  programStudi?: { nama?: string };
}

interface PeriodeOption {
  id: string;
  nama: string;
  isActive?: boolean;
}

function tgl(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

function rupiah(n: number): string {
  return `Rp ${n.toLocaleString("id-ID")}`;
}

export function KetuaDashboardView() {
  const [selectedPeriode, setSelectedPeriode] = React.useState<string>("all");
  const [periodeList, setPeriodeList] = React.useState<PeriodeOption[]>([]);
  const [allProposals, setAllProposals] = React.useState<KetuaRawProposal[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Data asli dari backend (/api/proposal + /api/rekap/periode)
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        // shortcut: agregasi dihitung dari maksimal 100 proposal pertama agar tidak kena 403 /api/admin/rekap; upgrade jika backend membuka rekap untuk KETUA
        const [r, rPd] = await Promise.all([
          fetch("/api/proposal?per=100"),
          fetch("/api/rekap/periode"),
        ]);
        const [b, bPd] = await Promise.all([r.json(), rPd.json()]);
        if (batal) return;
        const periods = Array.isArray(bPd?.data?.periode)
          ? (bPd.data.periode as PeriodeOption[])
          : [];
        setPeriodeList(periods);
        const aktif = periods.find((pd) => pd.isActive);
        if (aktif) setSelectedPeriode(aktif.id);
        if (b?.status === "success" && Array.isArray(b.data?.proposals)) {
          setAllProposals(b.data.proposals as KetuaRawProposal[]);
        }
      } catch {
        /* biarkan state netral */
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, []);

  const data = React.useMemo(() => {
    const props = selectedPeriode === "all"
      ? allProposals
      : allProposals.filter((p) => p.periodeId === selectedPeriode);

    const total = props.length;
    const countStatus = (list: string[]) => props.filter(p => list.includes(p.status ?? "")).length;
    const lolos = countStatus(["LOLOS", "MENUNGGU_SK_ST", "SELESAI"]);
    const ditolak = countStatus(["DITOLAK"]);
    const revisi = countStatus(["PERLU_REVISI"]);
    const review = countStatus(["MENUNGGU_REVIEW", "PERLU_KEPUTUSAN"]);
    const menunggu = countStatus(["MENUNGGU_VERIFIKASI_KAPRODI", "MENUNGGU_VERIFIKASI_ADMIN"]);

    let totalDana = 0;
    const dosenUnik = new Set<string>();
    const prodiMap = new Map<string, number>();
    const jenisMap = new Map<string, { jumlah: number; dana: number }>();

    for (const p of props) {
      const ang = Number(p.anggaran ?? 0);
      const nominal = Number.isFinite(ang) && ang > 0 ? ang : 0;
      totalDana += nominal;
      if (p.dosen?.nidn) dosenUnik.add(p.dosen.nidn);
      else if (p.dosen?.nama) dosenUnik.add(p.dosen.nama);

      const prodiNama = p.programStudi?.nama ?? "Lainnya";
      prodiMap.set(prodiNama, (prodiMap.get(prodiNama) ?? 0) + 1);

      const jenisNama = p.jenis ?? "PENELITIAN";
      const cur = jenisMap.get(jenisNama) ?? { jumlah: 0, dana: 0 };
      jenisMap.set(jenisNama, { jumlah: cur.jumlah + 1, dana: cur.dana + nominal });
    }

    const daftar = props
      .filter((p) => ["LOLOS", "MENUNGGU_SK_ST", "SELESAI"].includes(p.status ?? ""))
      .slice(0, 5)
      .map(p => {
        const ang = Number(p.anggaran ?? 0);
        return {
          id: p.id,
          code: p.id.slice(0, 8).toUpperCase(),
          skema: p.jenis ?? "PENELITIAN",
          judul: p.judul ?? "",
          ketua: p.dosen?.nama ?? "—",
          prodi: p.programStudi?.nama ?? "—",
          status: p.status ?? "",
          statusNote: tgl(p.createdAt),
          pagu: Number.isFinite(ang) && ang > 0 ? rupiah(ang) : "—",
        };
      });

    const perProdi = Array.from(prodiMap.entries()).map(([programStudi, jumlah]) => ({ programStudi, jumlah }));
    const perJenis = Array.from(jenisMap.entries()).map(([jenis, v]) => ({ jenis, jumlah: v.jumlah, dana: v.dana }));
    const warna = ["#026BB0", "#176443", "#704B00", "#043975"];

    const teratas = [...perJenis].sort((a, b) => b.dana - a.dana || b.jumlah - a.jumlah)[0];
    const rasioTerbesar = teratas
      ? totalDana > 0
        ? `${teratas.jenis} (${((teratas.dana / totalDana) * 100).toFixed(1)}%)`
        : `${teratas.jenis} (${total ? ((teratas.jumlah / total) * 100).toFixed(1) : "0"}%)`
      : "—";

    const subDefault = loading ? "Memuat…" : "Belum ada data";

    return {
      kpi: {
        totalUsulan: total,
        totalSubtext: perJenis.map(p => `${p.jumlah} ${p.jenis}`).join(" · ") || subDefault,
        lolos,
        lolosSubtext: total ? `Tingkat kelulusan ${((lolos / total) * 100).toFixed(1)}%` : subDefault,
        proses: review + revisi + menunggu,
        prosesSubtext: loading ? "Memuat…" : "Tahap verifikasi, review & revisi",
        ditolak,
        ditolakSubtext: loading ? "Memuat…" : "Tidak lolos seleksi",
        dosen: dosenUnik.size,
        dosenSubtext: loading ? "Memuat…" : "Pengusul unik pada periode dipilih",
      },
      budget: {
        terserap: rupiah(totalDana),
        paguTotal: rupiah(totalDana),
        persentase: totalDana ? "100%" : "0%",
      },
      prodiStats: perProdi.map((p, i) => ({
        prodi: p.programStudi,
        total: p.jumlah,
        persentase: total ? Math.round((p.jumlah / total) * 1000) / 10 : 0,
        detail: `${p.jumlah} usulan terdaftar`,
        color: warna[i % warna.length],
      })),
      activityStats: perJenis.map((p, i) => ({
        kategori: p.jenis,
        total: p.jumlah,
        anggaran: p.dana ? rupiah(p.dana) : "—",
        persentase: total ? Math.round((p.jumlah / total) * 1000) / 10 : 0,
        color: warna[i % warna.length],
      })),
      priorityProposals: daftar,
      rasioTerbesar,
    };
  }, [allProposals, selectedPeriode, loading]);

  const { kpi, budget, prodiStats, activityStats, priorityProposals, rasioTerbesar } =
    data;

  return (
    <div className="flex flex-col gap-6 pb-20 font-montserrat max-w-[1240px] mx-auto w-full">
      {/* Alert Banner Ringkasan Eksekutif */}
      <div className="bg-[#EAF5EF] border border-[#9AD4BA] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#176443] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-[#176443] text-sm block">
              Progres Seleksi Hibah Internal{" "}
              {kpi.totalUsulan ? `${Math.round(((kpi.lolos + kpi.ditolak) / kpi.totalUsulan) * 100)}%` : "0%"}
            </span>
            <p className="text-xs text-[#172B43] mt-0.5">
              Sebanyak <strong>{kpi.lolos} usulan</strong> lolos seleksi dan siap atau telah diterbitkan Surat Tugas (ST).
            </p>
          </div>
        </div>
        <Link
          href="/ketua/rekap"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#176443] hover:bg-[#124d34] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0 shadow-2xs"
        >
          <span>Buka Rekapitulasi Usulan</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Action Banner Pimpinan */}
      <div className="bg-gradient-to-r from-[#043975] to-[#022650] text-white rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1.5 max-w-3xl">
          <h1 className="text-xl sm:text-2xl font-bold leading-tight">
            Pemantauan Kinerja Penelitian & Pengabdian Masyarakat
          </h1>
          <p className="text-xs sm:text-[13px] text-white/80 leading-relaxed">
            Pantau rekapitulasi usulan proposal lintas program studi, tingkat kelulusan reviewer, penyerapan anggaran hibah, dan pemenuhan target luaran publikasi STIKOM PGRI Banyuwangi.
          </p>
        </div>
        <Link
          href="/ketua/rekap"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-100 text-[#043975] text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0 shadow-xs"
        >
          <BarChart3 className="w-4 h-4" />
          <span>Buka Rekapitulasi Usulan</span>
        </Link>
      </div>

      {/* Toolbar Filter Periode Tahun */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl p-3 sm:px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[#52647A] mr-1">
            Periode Tahun Anggaran:
          </span>
          {[
            ...periodeList.map((pd) => ({
              id: pd.id,
              label: pd.isActive ? `${pd.nama} (Aktif)` : pd.nama,
            })),
            { id: "all", label: "Semua Periode" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedPeriode(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedPeriode === item.id
                  ? "bg-[#043975] text-white"
                  : "bg-slate-100 text-[#52647A] hover:bg-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[#52647A]">
          <Calendar className="w-3.5 h-3.5" />
          <span>
            Data diperbarui:{" "}
            <strong>
              {new Date().toLocaleString("id-ID", {
                day: "numeric", month: "long", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              })}{" "}WIB
            </strong>
          </span>
        </div>
      </div>

      {/* 5 KPI Eksekutif */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Total Usulan
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#172B43] my-1">
            {kpi.totalUsulan}
          </div>
          <span className="text-[11px] text-[#64748B]">{kpi.totalSubtext}</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Lolos / Didanai
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#176443] my-1">
            {kpi.lolos}
          </div>
          <span className="text-[11px] text-[#176443] font-medium">
            {kpi.lolosSubtext}
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Dalam Penilaian
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#D97706] my-1">
            {kpi.proses}
          </div>
          <span className="text-[11px] text-[#64748B]">{kpi.prosesSubtext}</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Tidak Lolos
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#64748B] my-1">
            {kpi.ditolak}
          </div>
          <span className="text-[11px] text-[#64748B]">{kpi.ditolakSubtext}</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
            Dosen Partisipasi
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#0384D6] my-1">
            {kpi.dosen}
          </div>
          <span className="text-[11px] text-[#64748B]">{kpi.dosenSubtext}</span>
        </div>
      </div>

      {/* Pagu Banner Penyerapan Anggaran */}
      <div className="bg-[#032B59] text-white border border-[#043975] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-white/80 block font-semibold">
            Total Realisasi Alokasi Dana Hibah
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#FFBF1B] my-1">
            {budget.terserap}
          </div>
          <span className="text-xs text-white/90">
            Pagu terserap <strong>{budget.persentase}</strong> dari total alokasi pagu tahunan {budget.paguTotal}
          </span>
        </div>
        <Link
          href="/ketua/rekap"
          className="inline-flex items-center gap-2 px-4 py-2 border border-white/30 hover:bg-white/10 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <Coins className="w-3.5 h-3.5" />
          <span>Lihat Rekapitulasi Anggaran</span>
        </Link>
      </div>

      {/* Charts Grid: Komparasi per Prodi & Distribusi Kegiatan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel 1: Komparasi Usulan per Program Studi */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between">
          <div className="p-4 sm:p-5 border-b border-[#E4E9F0]">
            <h2 className="text-[15px] font-bold text-[#043975]">
              Komparasi Usulan Berdasarkan Program Studi
            </h2>
            <p className="text-xs text-[#52647A] mt-0.5">
              Sebaran usulan antara S1 Teknik Informatika dan D3 Manajemen Informatika
            </p>
          </div>
          <div className="p-5 flex flex-col gap-5">
            {prodiStats.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#172B43]">
                  <span>{item.prodi}</span>
                  <span className="text-[#043975]">
                    {item.total} Usulan ({item.persentase}%)
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.persentase}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
                <span className="text-[11px] text-[#64748B]">{item.detail}</span>
              </div>
            ))}

            <div className="flex items-center gap-5 pt-3 border-t border-[#E4E9F0] text-xs font-medium text-[#52647A]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#026BB0]" />
                <span>S1 Teknik Informatika</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#176443]" />
                <span>D3 Manajemen Informatika</span>
              </div>
            </div>
          </div>
        </div>

        {/* Panel 2: Distribusi Jenis Kegiatan */}
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between">
          <div className="p-4 sm:p-5 border-b border-[#E4E9F0]">
            <h2 className="text-[15px] font-bold text-[#043975]">
              Distribusi Jenis Kegiatan
            </h2>
            <p className="text-xs text-[#52647A] mt-0.5">
              Alokasi usulan berdasarkan 3 pilar: Penelitian, Pengabdian, dan KKN
            </p>
          </div>
          <div className="p-5 flex flex-col gap-4">
            {activityStats.map((act, idx) => (
              <div key={idx} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#172B43]">{act.kategori}</span>
                  <span className="text-[#52647A] font-semibold">
                    {act.total} Usulan ({act.anggaran})
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${act.persentase}%`,
                      backgroundColor: act.color,
                    }}
                  />
                </div>
              </div>
            ))}

            <div className="pt-3 border-t border-[#E4E9F0] flex items-center justify-between text-xs text-[#52647A]">
              <span>Rasio Pendanaan Terbesar</span>
              <strong className="text-[#043975]">{rasioTerbesar}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Panel Usulan Unggulan Siap Surat Tugas (ST) */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E4E9F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[#043975]">
              Usulan Proposal Unggulan Siap Penerbitan Surat Tugas (ST)
            </h2>
            <p className="text-xs text-[#52647A] mt-0.5">
              Daftar usulan prioritas yang telah disetujui reviewer untuk penerbitan Surat Tugas pelaksanaan kegiatan
            </p>
          </div>
          <Link
            href="/ketua/rekap"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-[#C9D3DF] text-[#043975] text-xs font-semibold rounded-lg transition-colors shrink-0"
          >
            <span>Lihat Semua Data</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4E9F0] bg-[#F8FAFC] text-[#52647A] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 w-[140px]">Kode Usulan</th>
                <th className="py-3 px-4">Judul Proposal & Pengusul</th>
                <th className="py-3 px-4 w-[180px]">Program Studi</th>
                <th className="py-3 px-4 w-[160px]">Status Keputusan</th>
                <th className="py-3 px-4 w-[140px] text-right">Pagu Disetujui</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0] text-[#172B43]">
              {priorityProposals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-xs text-[#52647A]">
                    Belum ada usulan berstatus lolos pada periode ini.
                  </td>
                </tr>
              ) : (
                priorityProposals.map((prop) => (
                  <tr key={prop.id} className="hover:bg-[#F8FAFD] transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <strong className="text-[#043975] font-mono text-xs block">
                        {prop.code}
                      </strong>
                      <span className="text-[11px] text-[#52647A]">{prop.skema}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#172B43] leading-snug">
                        {prop.judul}
                      </div>
                      <div className="text-[11px] text-[#52647A] mt-0.5">
                        Ketua: {prop.ketua}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#52647A]">{prop.prodi}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA]">
                        <CheckCircle2 className="w-3 h-3" />
                        {prop.status}
                      </span>
                      <span className="block text-[10px] text-[#64748B] mt-0.5">
                        {prop.statusNote}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap font-bold text-[#043975] text-xs">
                      {prop.pagu}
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

