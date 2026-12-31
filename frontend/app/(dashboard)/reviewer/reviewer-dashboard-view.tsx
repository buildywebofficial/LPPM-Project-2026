"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Search,
} from "lucide-react";
import {
  REVIEWER_METRICS,
  REVIEWER_DASHBOARD_TASKS,
  ReviewerTaskItem,
} from "@/lib/data/reviewer-dashboard-data";

const LABEL_JENIS: Record<string, string> = {
  PENELITIAN: "Penelitian",
  PENGABDIAN: "Pengabdian",
  KKN: "KKN",
};

const LABEL_TUGAS: Record<string, string> = {
  menunggu: "Menunggu Penilaian",
  proses: "Menunggu Keputusan",
  selesai: "Selesai Dinilai",
  revisi: "Perlu Revisi",
};

export function ReviewerDashboardView() {
  const [activeTab, setActiveTab] = useState<"all" | "Penelitian" | "Pengabdian" | "KKN">("all");
  const [tasks, setTasks] = useState<ReviewerTaskItem[]>(REVIEWER_DASHBOARD_TASKS);
  const [metrics, setMetrics] = useState(REVIEWER_METRICS);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Data asli dari backend (tugas reviewer = proposal pada tahap review/keputusan/revisi)
  useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100");
        const b = await r.json().catch(() => null);
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !Array.isArray(b?.data?.proposals)) {
          setErrorMsg(b?.detail || `Gagal memuat ringkasan tugas review (status ${r.status}).`);
          return;
        }
        const semuaTugas: ReviewerTaskItem[] = [];
        for (const p of b.data.proposals as Array<Record<string, any>>) {
          const myRev = Array.isArray(p.reviews) ? p.reviews[0] : null;
          if (!myRev) continue; // hanya proposal yang benar-benar ditugaskan ke reviewer ini
          const rek = myRev.rekomendasi as string | null | undefined;
          const st: ReviewerTaskItem["status"] = !rek
            ? "menunggu"
            : rek === "TERIMA"
              ? "selesai"
              : "revisi";
          const kategori = p.jenis === "PENGABDIAN" ? "Pengabdian" as const
            : p.jenis === "KKN" ? "KKN" as const : "Penelitian" as const;
          const ang = p.anggaran ? Number(p.anggaran) : 0;
          const ft = (p.fieldTambahan && typeof p.fieldTambahan === "object" ? p.fieldTambahan : {}) as Record<string, any>;
          semuaTugas.push({
            id: p.id,
            code: String(p.id).slice(0, 8).toUpperCase(),
            scheme: LABEL_JENIS[p.jenis ?? "PENELITIAN"] ?? "Penelitian",
            title: p.judul ?? "",
            author: p.dosen?.nama ?? "—",
            prodi: p.programStudi?.nama ?? "—",
            budget: ang > 0 ? `Rp ${ang.toLocaleString("id-ID")}` : "—",
            deadline: ft.penugasan?.deadline || "—",
            daysLeft: "—",
            status: st,
            statusLabel: LABEL_TUGAS[st] ?? st,
            category: kategori,
            actionText: st === "menunggu" ? "Nilai Sekarang" : "Lihat",
            actionHref: `/reviewer/penilaian/${p.id}`,
          });
        }
        const pendingOnly = semuaTugas.filter((t) => t.status === "menunggu");
        setTasks(pendingOnly);
        setMetrics({
          totalAssigned: String(semuaTugas.length),
          inReview: String(pendingOnly.length),
          completed: String(semuaTugas.filter((t) => t.status === "selesai").length),
          needRevision: String(semuaTugas.filter((t) => t.status === "revisi").length),
          rejected: "0",
        });
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server saat memuat dashboard.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadKey]);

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

      {/* 1. Alert Banner Batas Waktu Review (hanya tampil jika ada usulan menunggu) */}
      {tasks.length > 0 && (
        <div className="bg-[#FFF5D6] border border-[#F5D075] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#704B00] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#704B00] leading-relaxed">
              <strong className="font-bold block mb-0.5">
                Tenggat Waktu Penilaian Proposal Tahap I
              </strong>
              Ada <strong>{tasks.length} usulan proposal</strong> yang menunggu penilaian substantif Anda.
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

      {/* 2. Ringkasan 4 Metrik Reviewer */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Total Ditugaskan
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#043975]">
            {metrics.totalAssigned}
          </span>
          <span className="text-[11px] text-[#64748B]">Penugasan aktif</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Menunggu Penilaian
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#854D0E]">
            {metrics.inReview}
          </span>
          <span className="text-[11px] text-[#64748B]">Menunggu telaah</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Rekomendasi Terima
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#166534]">
            {metrics.completed}
          </span>
          <span className="text-[11px] text-[#64748B]">Selesai dinilai</span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-xs flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
            Rekomendasi Revisi
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-[#B42318]">
            {metrics.needRevision}
          </span>
          <span className="text-[11px] text-[#64748B]">Perlu revisi dosen</span>
        </div>
      </div>

      {/* 3. Action Banner Alur Keputusan Reviewer */}
      <div className="bg-[#043975] text-white rounded-xl p-6 sm:p-7 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-base sm:text-lg font-bold text-white">
            Alur Keputusan Evaluasi Proposal Hibah LPPM
          </h2>
          <p className="text-xs sm:text-sm text-[#EAF3FA] leading-relaxed">
            Tentukan keputusan telaah untuk setiap usulan: <strong>Terima</strong> (direkomendasikan lolos pendanaan) atau <strong>Revisi</strong> (perbaikan naskah sebelum penetapan) disertai catatan evaluasi untuk dosen pengusul.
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
            Semua ({tasks.length})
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
            Penelitian ({tasks.filter((t) => t.category === "Penelitian").length})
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
            Pengabdian Masyarakat ({tasks.filter((t) => t.category === "Pengabdian").length})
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
            KKN Tematik ({tasks.filter((t) => t.category === "KKN").length})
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
                    {task.status === "menunggu" && (
                      <span className="text-xs font-bold text-[#854D0E] tracking-[0.3px] inline-block">
                        {task.statusLabel}
                      </span>
                    )}
                    {task.status === "proses" && (
                      <span className="text-xs font-bold text-[#026AA7] tracking-[0.3px] inline-block">
                        {task.statusLabel}
                      </span>
                    )}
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

        {/* Loading / Error / Empty State */}
        {loading && (
          <div className="py-12 px-4 text-center text-sm text-[#52647A]">
            Memuat daftar usulan...
          </div>
        )}
        {!loading && errorMsg && (
          <div className="py-12 px-4 text-center">
            <h3 className="text-sm font-bold text-[#B42318] mb-1">Gagal Memuat Data</h3>
            <p className="text-xs text-[#52647A] mb-3">{errorMsg}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#043975] text-white hover:bg-[#032B59] cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        )}
        {!loading && !errorMsg && filteredTasks.length === 0 && (
          <div className="py-12 px-4 text-center">
            <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-[#EAF3FA] text-[#043975] flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#043975] mb-1">
              {tasks.length === 0
                ? "Belum Ada Usulan Menunggu Penilaian"
                : "Tidak Ada Usulan pada Kategori Ini"}
            </h3>
            <p className="text-xs text-[#52647A]">
              {tasks.length === 0
                ? "Seluruh usulan yang ditugaskan telah dinilai atau belum ada penugasan baru."
                : "Pilih tab \"Semua\" atau periksa penugasan pada kategori lainnya."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
