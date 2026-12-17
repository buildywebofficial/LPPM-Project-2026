"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  HelpCircle,
  Search,
} from "lucide-react";
import {
  type ReviewerTaskItem,
} from "@/lib/data/reviewer-dashboard-data";

function tgl(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

const PETA_TUGAS: Record<string, ReviewerTaskItem["status"]> = {
  MENUNGGU_REVIEW: "menunggu",
  PERLU_KEPUTUSAN: "proses",
  PERLU_REVISI: "revisi",
  MENUNGGU_SK_ST: "selesai",
  LOLOS: "selesai",
  SELESAI: "selesai",
  DITOLAK: "ditolak",
};

const LABEL_TUGAS: Record<string, string> = {
  menunggu: "Menunggu Penilaian",
  proses: "Menunggu Keputusan",
  selesai: "Selesai Dinilai",
  revisi: "Perlu Revisi",
  ditolak: "Ditolak",
};

export function ReviewerDashboardView() {
  const [activeTab, setActiveTab] = useState<"all" | "Penelitian" | "Pengabdian" | "KKN">("all");
  const [tasks, setTasks] = useState<ReviewerTaskItem[]>([]);
  const [periodeAktif, setPeriodeAktif] = useState<string>("Periode Berjalan");
  const [metrics, setMetrics] = useState({
    totalAssigned: "0",
    inReview: "0",
    completed: "0",
    needRevision: "0",
    rejected: "0",
  });

  // Data asli dari backend (tugas reviewer = proposal pada tahap review/keputusan/revisi)
  useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [r, rPd] = await Promise.all([
          fetch("/api/proposal?per=100"),
          fetch("/api/rekap/periode"),
        ]);
        const [b, bPd] = await Promise.all([r.json(), rPd.json()]);
        if (batal) return;
        const aktifPd = Array.isArray(bPd?.data?.periode)
          ? bPd.data.periode.find((pd: { isActive?: boolean; nama?: string }) => pd.isActive)?.nama
          : undefined;
        if (aktifPd) setPeriodeAktif(aktifPd);
        if (b?.status !== "success" || !Array.isArray(b.data?.proposals)) return;
        const hasil: ReviewerTaskItem[] = [];
        for (const p of b.data.proposals as Array<{
          id: string; jenis?: string; judul?: string; anggaran?: number | string | null;
          status?: string; createdAt?: string;
          dosen?: { nama?: string }; programStudi?: { nama?: string };
        }>) {
          const st = PETA_TUGAS[p.status ?? ""];
          if (!st) continue; // bukan tahap reviewer
          const kategori = p.jenis === "PENGABDIAN" ? "Pengabdian" as const
            : p.jenis === "KKN" ? "KKN" as const : "Penelitian" as const;
          const nominal = Number(p.anggaran ?? 0);
          hasil.push({
            id: p.id,
            code: p.id.slice(0, 8).toUpperCase(),
            scheme: p.jenis ?? "PENELITIAN",
            title: p.judul ?? "",
            author: p.dosen?.nama ?? "—",
            prodi: p.programStudi?.nama ?? "—",
            budget: Number.isFinite(nominal) && nominal > 0 ? `Rp ${nominal.toLocaleString("id-ID")}` : "—",
            deadline: tgl(p.createdAt),
            daysLeft: "—",
            status: st,
            statusLabel: LABEL_TUGAS[st] ?? st,
            category: kategori,
            actionText: st === "menunggu" ? "Nilai" : "Lihat",
            actionHref: `/reviewer/penilaian/${p.id}`,
          });
        }
        setTasks(hasil);
        setMetrics({
          totalAssigned: String(hasil.length),
          inReview: String(hasil.filter(t => t.status === "menunggu" || t.status === "proses").length),
          completed: String(hasil.filter(t => t.status === "selesai").length),
          needRevision: String(hasil.filter(t => t.status === "revisi").length),
          rejected: String(hasil.filter(t => t.status === "ditolak").length),
        });
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);

  const menungguCount = useMemo(
    () => tasks.filter((t) => t.status === "menunggu").length,
    [tasks]
  );

  const tabCounts = useMemo(() => ({
    all: tasks.length,
    Penelitian: tasks.filter((t) => t.category === "Penelitian").length,
    Pengabdian: tasks.filter((t) => t.category === "Pengabdian").length,
    KKN: tasks.filter((t) => t.category === "KKN").length,
  }), [tasks]);

  const filteredTasks = useMemo(() => {
    if (activeTab === "all") return tasks;
    return tasks.filter((item) => item.category === activeTab);
  }, [tasks, activeTab]);

  return (
    <div className="space-y-6">
      {/* Top Header & Breadcrumb */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#52647A] mb-1">
          <Link
            href="/reviewer"
            className="hover:text-[#043975] transition-colors"
          >
            Ruang Reviewer
          </Link>
          <span>/</span>
          <span className="text-[#043975]">Dashboard</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#043975]">
          Dashboard Ruang Reviewer
        </h1>
        <p className="text-xs sm:text-sm text-[#52647A] mt-1">
          Pantau ringkasan tugas penilaian usulan proposal hibah penelitian dan pengabdian masyarakat LPPM STIKOM PGRI Banyuwangi.
        </p>
      </div>

      {/* 1. Alert Banner Batas Waktu Review — hanya tampil bila ada proposal menunggu penilaian */}
      {menungguCount > 0 && (
        <div className="bg-[#FFF5D6] border border-[#F5D075] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#704B00] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#704B00] leading-relaxed">
              <strong className="font-bold block mb-0.5">
                Antrean Penilaian Proposal Menunggu Telaah
              </strong>
              Ada <strong>{menungguCount} usulan proposal</strong> yang menunggu penilaian substantif Anda.
            </div>
          </div>

          <Link
            href="/reviewer/tugas"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors shrink-0 shadow-xs"
          >
            <span>Lihat Usulan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 2. Ringkasan 5 Metrik Reviewer */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Total Ditugaskan
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#043975]">
            {metrics.totalAssigned}
          </span>
          <span className="text-[11px] text-[#64748B]">{periodeAktif}</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Sedang Direview
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#854D0E]">
            {metrics.inReview}
          </span>
          <span className="text-[11px] text-[#64748B]">Menunggu telaah</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Selesai Direview
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#166534]">
            {metrics.completed}
          </span>
          <span className="text-[11px] text-[#64748B]">Selesai dinilai</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Butuh Revisi
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#B42318]">
            {metrics.needRevision}
          </span>
          <span className="text-[11px] text-[#64748B]">Perlu revisi dosen</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1 col-span-2 sm:col-span-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Ditolak
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#52647A]">
            {metrics.rejected}
          </span>
          <span className="text-[11px] text-[#64748B]">Tidak lolos standar</span>
        </div>
      </div>

      {/* 3. Action Banner Alur Keputusan Reviewer */}
      <div className="bg-[#043975] text-white rounded-xl p-6 sm:p-7 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-base sm:text-lg font-bold text-white">
            Alur Keputusan Evaluasi Proposal Hibah LPPM
          </h2>
          <p className="text-xs sm:text-sm text-[#EAF3FA] leading-relaxed">
            Tentukan keputusan telaah untuk setiap usulan: <strong>Terima</strong> (lolos pendanaan), <strong>Revisi</strong> (perbaikan naskah sebelum penetapan), atau <strong>Tolak</strong> (tidak memenuhi kriteria kelayakan) disertai catatan evaluasi untuk dosen pengusul.
          </p>
        </div>

        <Link
          href="/reviewer/tugas"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-lg bg-[#FFBF1B] text-[#043975] hover:bg-[#E5AC18] transition-colors shadow-xs shrink-0 whitespace-nowrap"
        >
          <span>Mulai Penilaian Usulan</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* 4. Filter Kategori Kegiatan */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl px-5 py-3 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-[0.5px] mr-1.5">
            Filter Kegiatan:
          </span>
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
              activeTab === "all"
                ? "bg-[#043975] text-white border-[#043975]"
                : "bg-white text-[#52647A] border-[#C9D3DF] hover:bg-[#EAF3FA] hover:text-[#043975] hover:border-[#0384D6]"
            }`}
          >
            Semua ({tabCounts.all})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("Penelitian")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
              activeTab === "Penelitian"
                ? "bg-[#043975] text-white border-[#043975]"
                : "bg-white text-[#52647A] border-[#C9D3DF] hover:bg-[#EAF3FA] hover:text-[#043975] hover:border-[#0384D6]"
            }`}
          >
            Penelitian ({tabCounts.Penelitian})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("Pengabdian")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
              activeTab === "Pengabdian"
                ? "bg-[#043975] text-white border-[#043975]"
                : "bg-white text-[#52647A] border-[#C9D3DF] hover:bg-[#EAF3FA] hover:text-[#043975] hover:border-[#0384D6]"
            }`}
          >
            Pengabdian Masyarakat ({tabCounts.Pengabdian})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("KKN")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
              activeTab === "KKN"
                ? "bg-[#043975] text-white border-[#043975]"
                : "bg-white text-[#52647A] border-[#C9D3DF] hover:bg-[#EAF3FA] hover:text-[#043975] hover:border-[#0384D6]"
            }`}
          >
            KKN Tematik ({tabCounts.KKN})
          </button>
        </div>

        <div className="text-xs text-[#52647A]">
          Menampilkan <strong className="font-bold text-[#172B43]">{filteredTasks.length} usulan aktif</strong> ditugaskan kepada Anda
        </div>
      </div>

      {/* 5. Tabel Daftar Usulan Menunggu Penilaian */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-xs overflow-hidden">
        <div className="px-6 py-4.5 border-b border-[#C9D3DF] bg-[#EAF3FA] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#043975]">
              Daftar Usulan Menunggu Penilaian
            </h2>
            <div className="text-xs text-[#52647A] font-medium mt-0.5">
              Periksa naskah proposal dan tentukan keputusan telaah sebelum batas waktu berakhir.
            </div>
          </div>
          <Link
            href="/reviewer/tugas"
            className="inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-semibold rounded-md border border-[#043975] bg-white text-[#043975] hover:bg-[#EAF3FA] transition-colors whitespace-nowrap shadow-2xs"
          >
            Lihat Semua Tugas
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-white border-b-2 border-[#C9D3DF] text-[#043975] uppercase text-[11px] font-bold tracking-[0.5px]">
                <th scope="col" className="py-3.5 px-5 w-[140px]">
                  Kode &amp; Skema
                </th>
                <th scope="col" className="py-3.5 px-5">
                  Judul Proposal &amp; Tim Pengusul
                </th>
                <th scope="col" className="py-3.5 px-5 w-[140px]">
                  Pagu Anggaran
                </th>
                <th scope="col" className="py-3.5 px-5 w-[130px]">
                  Tenggat Waktu
                </th>
                <th scope="col" className="py-3.5 px-5 w-[150px]">
                  Status Penilaian
                </th>
                <th scope="col" className="py-3.5 px-5 w-[130px] text-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {filteredTasks.map((task) => (
                <tr
                  key={task.id}
                  className="hover:bg-[#F8FAFD] transition-colors"
                >
                  <td className="py-4 px-5 align-middle">
                    <div className="font-bold text-[#043975]">
                      {task.code}
                    </div>
                    <div className="text-[11px] text-[#52647A] mt-0.5">
                      {task.scheme}
                    </div>
                  </td>

                  <td className="py-4 px-5 align-middle">
                    <div className="font-bold text-[#043975] leading-snug mb-0.5">
                      {task.title}
                    </div>
                    <div className="text-xs text-[#52647A]">
                      Pengusul: <strong className="font-bold text-[#172B43]">{task.author}</strong> · {task.prodi}
                    </div>
                  </td>

                  <td className="py-4 px-5 align-middle font-bold text-[#043975] text-xs whitespace-nowrap">
                    {task.budget}
                  </td>

                  <td className="py-4 px-5 align-middle whitespace-nowrap">
                    <div className={`font-semibold text-xs ${task.isUrgent ? "text-[#B42318]" : "text-[#172B43]"}`}>
                      {task.deadline}
                    </div>
                    <div className="text-[11px] text-[#52647A] mt-0.5">
                      {task.daysLeft}
                    </div>
                  </td>

                  <td className="py-4 px-5 align-middle whitespace-nowrap">
                    <span
                      className={`text-xs font-bold tracking-[0.3px] inline-block ${
                        task.status === "menunggu"
                          ? "text-[#854D0E]"
                          : task.status === "proses"
                          ? "text-[#0384D6]"
                          : task.status === "selesai"
                          ? "text-[#166534]"
                          : "text-[#B42318]"
                      }`}
                    >
                      {task.statusLabel}
                    </span>
                  </td>

                  <td className="py-4 px-5 align-middle text-center whitespace-nowrap">
                    <Link
                      href={task.actionHref}
                      className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-2xs whitespace-nowrap"
                    >
                      {task.actionText}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredTasks.length === 0 && (
          <div className="py-12 px-4 text-center">
            <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-[#EAF3FA] text-[#043975] flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#043975] mb-1">
              Tidak Ada Usulan pada Kategori Ini
            </h3>
            <p className="text-xs text-[#52647A]">
              Pilih tab &ldquo;Semua&rdquo; atau periksa penugasan pada kategori lainnya.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
