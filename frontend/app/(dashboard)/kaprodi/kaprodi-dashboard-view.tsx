"use client";

import * as React from "react";
import Link from "next/link";
import {
  KAPRODI_DASHBOARD_DATA,
  type KaprodiDashboardData,
} from "@/lib/data/kaprodi-dashboard-data";

interface KaprodiDashboardViewProps {
  initialData?: KaprodiDashboardData;
}

function tgl(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

const PETA_TAHAP: Record<string, keyof KaprodiDashboardData["stats"]> = {
  "Menunggu Verifikasi": "antrean",
  Lolos: "disetujui",
  "Perlu Revisi": "revisi",
  Ditolak: "ditolak",
};

export function KaprodiDashboardView({
  initialData,
}: KaprodiDashboardViewProps) {
  const [prodiNama, setProdiNama] = React.useState<string>("Program Studi");
  const [data, setData] = React.useState<KaprodiDashboardData>(
    initialData ?? {
      stats: { antrean: 0, disetujui: 0, revisi: 0, ditolak: 0 },
      urgentAlert: { title: "Antrean Verifikasi", description: "", deadline: "akhir periode" },
      periodBanner: { title: "Memuat Periode...", description: "Memuat ringkasan usulan program studi...", deadline: "" },
      roadmap: KAPRODI_DASHBOARD_DATA.roadmap,
      queueProposals: [],
    }
  );

  // Data asli dari backend (rekap KAPRODI + antrean terbaru)
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [r1, r2] = await Promise.all([
          fetch("/api/kaprodi/rekap"),
          fetch("/api/proposal"),
        ]);
        const [b1, b2] = await Promise.all([r1.json(), r2.json()]);
        if (batal) return;
        if (b1?.status !== "success" || !b1.data) return;

        const stats = { antrean: 0, disetujui: 0, revisi: 0, ditolak: 0 };
        for (const s of (b1.data.perStatus ?? []) as Array<{ tahap: string; jumlah: number }>) {
          const kunci = PETA_TAHAP[s.tahap];
          if (kunci) stats[kunci] = s.jumlah;
        }
        const periodeNama = b1.data.periode?.nama ?? "—";
        const prodi = b1.data.programStudi ?? "Program Studi";
        setProdiNama(prodi);

        let queue: KaprodiDashboardData["queueProposals"] = [];
        if (b2?.status === "success" && Array.isArray(b2.data?.proposals)) {
          const menungguKaprodi = (b2.data.proposals as Array<{
            id: string; judul?: string; jenis?: string; status?: string; createdAt?: string;
            dosen?: { nama?: string }; _count?: { anggota?: number };
          }>).filter((p) => p.status === "MENUNGGU_VERIFIKASI_KAPRODI");

          stats.antrean = menungguKaprodi.length;
          queue = menungguKaprodi.slice(0, 8).map((p) => ({
            id: p.id,
            code: p.id.slice(0, 8).toUpperCase(),
            title: p.judul ?? "",
            author: p.dosen?.nama ?? "—",
            scheme: p.jenis ?? "PENELITIAN",
            members: p._count?.anggota ? `${p._count.anggota} anggota` : "",
            statusText: (p.status ?? "").replaceAll("_", " "),
            statusVariant: "warning" as const,
            submittedDate: tgl(p.createdAt),
            timeAgo: tgl(p.createdAt),
          }));
        }

        setData({
          stats,
          urgentAlert: {
            title: `Antrean verifikasi ${periodeNama}`,
            description: "",
            deadline: "akhir periode",
          },
          periodBanner: {
            title: `Periode ${periodeNama}`,
            description: `${b1.data.totalProposal ?? 0} proposal · ${prodi}`,
            deadline: b1.data.periode?.isActive ? "Aktif" : "Nonaktif",
          },
          roadmap: KAPRODI_DASHBOARD_DATA.roadmap,
          queueProposals: queue,
        });
      } catch { /* biarkan state netral */ }
    })();
    return () => { batal = true; };
  }, []);

  const { stats, urgentAlert, periodBanner, roadmap, queueProposals } = data;

  return (
    <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[1360px] mx-auto w-full">
      {/* Notifikasi Alert Mendesak — hanya tampil jika ada antrean verifikasi Kaprodi */}
      {stats.antrean > 0 && (
        <div className="bg-[#FFF5D6] border border-[#F5D075] rounded-2xl p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="text-[13px] text-[#172B43] leading-relaxed">
            <span className="text-[11px] font-bold text-[#704B00] uppercase tracking-wide block mb-0.5">
              {urgentAlert.title}
            </span>
            Ada <strong>{stats.antrean} usulan proposal dosen {prodiNama}</strong>{" "}
            yang menunggu verifikasi kesesuaian keilmuan sebelum{" "}
            <strong>{urgentAlert.deadline}</strong>.
          </div>

          <Link
            href="/kaprodi/antrean"
            className="inline-flex items-center justify-center px-3.5 py-1.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs shrink-0 whitespace-nowrap self-end sm:self-auto"
          >
            Buka Antrean
          </Link>
        </div>
      )}

      {/* Ringkasan Metrik Usulan Prodi (4 Stat Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[#52647A]">
            Antrean Verifikasi
          </span>
          <div className="text-[28px] font-bold text-[#043975] leading-none">
            {stats.antrean}
          </div>
          <span className="text-[11px] text-[#64748B]">
            Menunggu Keputusan Keilmuan
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[#52647A]">
            Telah Disetujui
          </span>
          <div className="text-[28px] font-bold text-[#043975] leading-none">
            {stats.disetujui}
          </div>
          <span className="text-[11px] text-[#64748B]">
            Diteruskan ke Penugasan Reviewer
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[#52647A]">
            Perlu Revisi
          </span>
          <div className="text-[28px] font-bold text-[#043975] leading-none">
            {stats.revisi}
          </div>
          <span className="text-[11px] text-[#64748B]">
            Catatan Perbaikan Keilmuan
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[#52647A]">
            Ditolak
          </span>
          <div className="text-[28px] font-bold text-[#043975] leading-none">
            {stats.ditolak}
          </div>
          <span className="text-[11px] text-[#64748B]">
            Tidak Sesuai Roadmap Prodi
          </span>
        </div>
      </div>

      {/* Aksi Cepat & Periode Verifikasi Banner */}
      <div className="bg-[#043975] text-white rounded-2xl p-7 sm:px-8 sm:py-7 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border border-white/10">
        <div>
          <h2 className="text-[18px] font-bold text-white leading-snug mb-1.5">
            {periodBanner.title}
          </h2>
          <p className="text-[13px] text-[#EAF3FA] leading-relaxed max-w-[680px]">
            {periodBanner.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
          <Link
            href="/kaprodi/antrean"
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 bg-[#FFBF1B] hover:bg-[#C08900] text-[#043975] text-xs font-bold rounded-lg transition-colors shadow-xs whitespace-nowrap"
          >
            Verifikasi Usulan
          </Link>
          <Link
            href="/kaprodi/riwayat"
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 bg-transparent hover:bg-white/10 border border-white/40 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Lihat Riwayat
          </Link>
        </div>
      </div>

      {/* Panel Roadmap Riset Prodi — hanya tampil bila data roadmap tersedia */}
      {roadmap.length > 0 && (
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-[18px] border-b border-[#C9D3DF] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-[16px] font-bold text-[#043975]">
              Roadmap Penelitian Program Studi {prodiNama}
            </h3>
            <span className="text-[11px] font-medium text-[#52647A]">
              Acuan Kesesuaian Tema Usulan
            </span>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 bg-white">
            {roadmap.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-1">
                <span className="text-[12px] font-bold tracking-wide text-[#043975] uppercase">
                  {item.domain}
                </span>
                <div className="text-[13px] font-semibold text-[#172B43] leading-snug">
                  {item.title}
                </div>
                <div className="text-[12px] text-[#52647A]">
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabel Usulan Menunggu Tindakan */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-[18px] border-b border-[#C9D3DF] bg-white flex items-center justify-between">
          <h3 className="text-[16px] font-bold text-[#043975]">
            Usulan Menunggu Tindakan
          </h3>
          <Link
            href="/kaprodi/antrean"
            className="inline-flex items-center px-3.5 py-1.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Lihat Semua Antrean
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b-2 border-[#C9D3DF] bg-[#EAF3FA] text-[11px] font-bold text-[#043975] uppercase tracking-wider">
                <th className="py-3 px-5 w-[16%]">Kode & Skema</th>
                <th className="py-3 px-5 w-[42%]">Judul Usulan & Pengusul</th>
                <th className="py-3 px-5 w-[14%]">Tanggal Masuk</th>
                <th className="py-3 px-5 w-[16%]">Status</th>
                <th className="py-3 px-5 text-right w-[12%]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {queueProposals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-5 text-center text-xs text-[#52647A]">
                    Tidak ada usulan yang menunggu verifikasi Kaprodi saat ini.
                  </td>
                </tr>
              ) : (
                queueProposals.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F8FAFD] transition-colors"
                  >
                    <td className="py-4 px-5 align-middle">
                      <strong className="text-[#043975] block font-bold text-[13px]">
                        {item.code}
                      </strong>
                      <span className="text-[12px] text-[#52647A] mt-0.5 block">
                        {item.scheme}
                      </span>
                    </td>

                    <td className="py-4 px-5 align-middle">
                      <span className="font-semibold text-[#043975] leading-snug block text-[13px]">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-[#52647A] block mt-1">
                        {item.author}
                        {item.members ? ` · ${item.members}` : ""}
                      </span>
                    </td>

                    <td className="py-4 px-5 align-middle text-[13px] text-[#172B43]">
                      {item.submittedDate}
                    </td>

                    <td className="py-4 px-5 align-middle">
                      <span className="text-[11px] font-bold tracking-wide text-[#854D0E] uppercase block">
                        {item.statusText}
                      </span>
                      <span className="text-[12px] text-[#52647A] block mt-0.5">
                        {item.timeAgo}
                      </span>
                    </td>

                    <td className="py-4 px-5 align-middle text-right">
                      <Link
                        href={`/kaprodi/verifikasi/${item.id}`}
                        className="inline-flex items-center justify-center px-4 py-1.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-[12px] font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        Proses Verifikasi
                      </Link>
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
