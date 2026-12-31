"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  HIBAH_STAGES_DATA,
  ACTIVE_PROPOSALS_DATA,
} from "@/lib/data/dosen-dashboard-data";
import { cn } from "@/lib/utils";

function tglPendek(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

const PETA: Record<string, { teks: string; sub: string; varian: "warning" | "info" | "success" | "danger" }> = {
  DRAFT: { teks: "DRAF", sub: "Belum dikirim", varian: "warning" },
  PERLU_REVISI: { teks: "PERLU REVISI", sub: "Catatan reviewer", varian: "warning" },
  MENUNGGU_VERIFIKASI_KAPRODI: { teks: "VERIFIKASI KAPRODI", sub: "Menunggu verifikasi", varian: "info" },
  MENUNGGU_VERIFIKASI_ADMIN: { teks: "VERIFIKASI ADMIN", sub: "Menunggu verifikasi", varian: "info" },
  MENUNGGU_REVIEW: { teks: "DALAM PENILAIAN", sub: "Tahap double blind review", varian: "info" },
  PERLU_KEPUTUSAN: { teks: "PERLU KEPUTUSAN", sub: "Menunggu keputusan LPPM", varian: "info" },
  MENUNGGU_SK_ST: { teks: "MENUNGGU SK/ST", sub: "Penerbitan surat", varian: "info" },
  LOLOS: { teks: "DIDANAI", sub: "Usulan lolos seleksi", varian: "success" },
  SELESAI: { teks: "SELESAI", sub: "Kegiatan tuntas", varian: "success" },
  DITOLAK: { teks: "DITOLAK", sub: "Tidak lolos seleksi", varian: "danger" },
};

const LABEL_JENIS: Record<string, string> = {
  PENELITIAN: "Penelitian",
  PENGABDIAN: "Pengabdian",
  KKN: "KKN",
};

export default function DosenDashboardPage() {
  const [stats, setStats] = React.useState({
    totalUsulan: 0, totalUsulanSub: "0 Penelitian · 0 Pengabdian · 0 KKN",
    perluRevisi: 0, perluRevisiSub: "Catatan Reviewer Masuk",
    dalamPenilaian: 0, dalamPenilaianSub: "Tahap verifikasi & review",
    didanaiSelesai: 0, didanaiSelesaiSub: "Didanai & selesai",
  });
  const [aktif, setAktif] = React.useState(ACTIVE_PROPOSALS_DATA.slice(0, 0));
  const [perluRevisiItem, setPerluRevisiItem] = React.useState<{ id: string; code: string; title: string } | null>(null);
  const [tahap, setTahap] = React.useState<typeof HIBAH_STAGES_DATA>([]);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [reloadTick, setReloadTick] = React.useState(0);

  // Data asli dari backend (usulan milik dosen yang login)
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
          setErrorMsg(b?.detail ?? `Gagal memuat data dashboard (HTTP ${r.status}).`);
          return;
        }
        const props = b.data.proposals as Array<{
          id: string; jenis?: string; judul?: string; status?: string; createdAt?: string; updatedAt?: string;
          _count?: { anggota?: number };
        }>;
        const jumlah = (pred: (s: string) => boolean) => props.filter(p => pred(p.status ?? "")).length;
        const jenis = (j: string) => props.filter(p => p.jenis === j).length;

        setStats({
          totalUsulan: props.length,
          totalUsulanSub: `${jenis("PENELITIAN")} Penelitian · ${jenis("PENGABDIAN")} Pengabdian · ${jenis("KKN")} KKN`,
          perluRevisi: jumlah(s => s === "PERLU_REVISI"),
          perluRevisiSub: "Catatan Reviewer Masuk",
          dalamPenilaian: jumlah(s => s.includes("REVIEW") || s.includes("KEPUTUSAN") || s.includes("VERIFIKASI")),
          dalamPenilaianSub: "Tahap verifikasi & review",
          didanaiSelesai: jumlah(s => s === "LOLOS" || s === "SELESAI"),
          didanaiSelesaiSub: "Didanai & selesai",
        });

        const revPertama = props.find(p => p.status === "PERLU_REVISI");
        setPerluRevisiItem(
          revPertama
            ? { id: revPertama.id, code: revPertama.id.slice(0, 8).toUpperCase(), title: revPertama.judul ?? "" }
            : null
        );

        // Tahap hibah DINAMIS dari status proposal terbaru dosen.
        const PETA_TAHAP: Array<{ dari: string[]; judul: string }> = [
          { dari: ["DRAFT", "PERLU_REVISI"], judul: "Pengajuan & Revisi Draf" },
          { dari: ["MENUNGGU_VERIFIKASI_KAPRODI", "MENUNGGU_VERIFIKASI_ADMIN"], judul: "Verifikasi Keilmuan" },
          { dari: ["MENUNGGU_REVIEW", "PERLU_KEPUTUSAN"], judul: "Review & Keputusan" },
          { dari: ["MENUNGGU_SK_ST", "LOLOS"], judul: "Pencairan & Pelaksanaan" },
          { dari: ["SELESAI"], judul: "Laporan & Penutupan" },
        ];
        const terbaru = props[0];
        if (!terbaru) {
          setTahap(PETA_TAHAP.map((t, i) => ({
            id: "stage-" + (i + 1),
            stepNum: "TAHAP " + String(i + 1).padStart(2, "0"),
            title: t.judul,
            state: "upcoming" as const,
            statusLabel: "MENUNGGU",
            dateRange: "Belum ada usulan",
          })));
        } else {
          const statusTerkini = terbaru.status ?? "";
          let idxAktif = PETA_TAHAP.findIndex(t => t.dari.includes(statusTerkini));
          if (idxAktif < 0) idxAktif = 0;
          const tgl = (iso?: string) => iso
            ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
            : "—";
          setTahap(PETA_TAHAP.map((t, i) => ({
            id: "stage-" + (i + 1),
            stepNum: "TAHAP " + String(i + 1).padStart(2, "0"),
            title: t.judul,
            state: statusTerkini === "SELESAI" || i < idxAktif
              ? ("completed" as const)
              : i === idxAktif ? ("active" as const) : ("upcoming" as const),
            statusLabel: statusTerkini === "SELESAI" || i < idxAktif
              ? "SELESAI" : i === idxAktif ? "BERJALAN" : "MENUNGGU",
            dateRange: i === idxAktif
              ? (statusTerkini === "SELESAI" ? `Selesai ${tgl(terbaru.updatedAt)}` : `Mulai ${tgl(terbaru.createdAt)}`)
              : i < idxAktif ? "Dijalankan" : "Belum dimulai",
          })));
        }

        setAktif(props.slice(0, 5).map(p => {
          const st = PETA[p.status ?? ""] ?? { teks: (p.status ?? "").replaceAll("_", " "), sub: "", varian: "info" as const };
          return {
            id: p.id,
            code: p.id.slice(0, 8).toUpperCase(),
            scheme: LABEL_JENIS[p.jenis ?? ""] ?? p.jenis ?? "Penelitian",
            title: p.judul ?? "",
            members: p._count?.anggota ? `${p._count.anggota} anggota tim` : "",
            statusText: st.teks,
            statusSub: st.sub ? `${st.sub} · ${tglPendek(p.createdAt)}` : tglPendek(p.createdAt),
            statusVariant: st.varian,
            actionLabel: "Lihat Detail",
            actionHref: `/dosen/proposal/${p.id}`,
            statusAsli: p.status ?? "",
          };
        }));
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  const perluRevisi = perluRevisiItem;

  return (
    <div className="flex flex-col gap-8 pb-10">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
          Dashboard Dosen
        </h1>
        <p className="text-xs sm:text-[13px] text-[#52647A]">
          Ringkasan usulan penelitian, pengabdian, dan KKN Anda di LPPM STIKOM PGRI Banyuwangi.
        </p>
      </div>

      {errorMsg && (
        <div className="bg-[#FDEDEA] border border-[#F7B5A9] rounded-xl p-4 flex items-center justify-between gap-3 text-xs text-[#B42318]">
          <span className="font-semibold">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setReloadTick((t) => t + 1)}
            className="px-3 py-1 bg-white border border-[#F7B5A9] rounded-md font-semibold hover:bg-[#FEF2F2] cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Notifikasi Alert Mendesak — hanya tampil bila ada usulan benar-benar perlu revisi */}
      {perluRevisi && (
      <section
        aria-label="Pemberitahuan Mendesak"
        className="bg-[#FFF5D6] border border-[#F5D075] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
      >
        <div className="flex items-start gap-3.5">
          <AlertCircle className="w-5 h-5 text-[#854D0E] shrink-0 mt-0.5" />
          <div className="text-[13px] text-[#704B00] leading-relaxed">
            <span className="font-bold text-[#172B43] block mb-0.5 text-[14px]">
              Revisi Proposal Perlu Ditindaklanjuti
            </span>
            Proposal Anda{" "}
            <strong>&ldquo;{perluRevisi.title}&rdquo;</strong>{" "}
            memiliki catatan perbaikan dari reviewer. Unggah berkas revisi
            sesuai tenggat yang ditentukan.
          </div>
        </div>

        <Link
          href="/dosen/revisi"
          className="shrink-0 px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs whitespace-nowrap"
        >
          Buka Catatan Revisi
        </Link>
      </section>
      )}

      {/* Ringkasan Metrik Usulan Dosen */}
      <section aria-label="Metrik Ringkasan Usulan">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            label="Total Usulan Saya"
            value={stats.totalUsulan}
            subtext={stats.totalUsulanSub}
          />
          <StatCard
            label="Perlu Revisi"
            value={stats.perluRevisi}
            subtext={stats.perluRevisiSub}
            valueClassName="text-[#854D0E]"
          />
          <StatCard
            label="Dalam Penilaian"
            value={stats.dalamPenilaian}
            subtext={stats.dalamPenilaianSub}
          />
          <StatCard
            label="Didanai / Selesai"
            value={stats.didanaiSelesai}
            subtext={stats.didanaiSelesaiSub}
            valueClassName="text-[#166534]"
          />
        </div>
      </section>

      {/* Aksi Cepat & Unduhan Template */}
      <section
        aria-label="Informasi Hibah Internal"
        className="bg-[#043975] text-white rounded-2xl p-7 lg:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border border-white/12 shadow-sm"
      >
        <div className="max-w-2xl">
          <h2 className="text-[18px] font-bold text-white mb-1.5 leading-snug">
            Penerimaan Proposal Hibah Internal Telah Dibuka
          </h2>
          <p className="text-[13px] text-[#EAF3FA] leading-relaxed">
            Pengunggahan proposal riset (PDP, PTU) dan pengabdian (PKM) dibuka
            hingga batas waktu periode berjalan pukul 23:59 WIB. Pastikan akses
            tautan Google Drive dokumen proposal sudah disetel terbuka agar
            dapat ditinjau reviewer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/dosen/pengajuan"
            className="px-4 py-2.5 bg-[#FFBF1B] hover:bg-[#C08900] text-[#043975] text-xs font-bold rounded-lg transition-colors shadow-xs"
          >
            + Ajukan Usulan Baru
          </Link>
        </div>
      </section>

      {/* Linimasa Siklus Tahapan Hibah */}
      <section
        aria-label="Linimasa Siklus Hibah"
        className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden"
      >
        <div className="p-4 sm:px-6 py-4.5 border-b border-[#C9D3DF] flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-white">
          <h3 className="text-[15px] font-bold text-[#043975]">
            Siklus Tahapan Hibah Internal
          </h3>
          <span className="text-[11px] font-semibold text-[#52647A]">
            Tahap Aktif: {tahap.find((s) => s.state === "active")?.title ?? "—"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 p-6 bg-white">
          {tahap.map((stage) => {
            const isCompleted = stage.state === "completed";
            const isActive = stage.state === "active";

            return (
              <div
                key={stage.id}
                className={cn(
                  "flex flex-col gap-1 relative pl-4 border-l-2 transition-all",
                  isActive
                    ? "border-[#043975]"
                    : isCompleted
                    ? "border-emerald-600"
                    : "border-[#C9D3DF]"
                )}
              >
                <span
                  className={cn(
                    "text-[11px] font-bold tracking-[0.5px]",
                    isActive || isCompleted
                      ? "text-[#043975]"
                      : "text-[#64748B]"
                  )}
                >
                  {stage.stepNum} · {stage.statusLabel}
                </span>
                <div className="text-[14px] font-bold text-[#043975] leading-snug">
                  {stage.title}
                </div>
                <div className="text-[12px] text-[#52647A]">
                  {stage.dateRange}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tabel Daftar Usulan Aktif Dosen */}
      <section
        aria-label="Tabel Usulan Aktif Dosen"
        className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden"
      >
        <div className="p-4 sm:px-6 py-4.5 border-b border-[#C9D3DF] flex items-center justify-between gap-4 bg-white">
          <h3 className="text-[15px] font-bold text-[#043975]">
            Daftar Usulan Aktif
          </h3>
          <Link
            href="/dosen/proposal"
            className="px-3.5 py-1.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Lihat Semua Usulan
          </Link>
        </div>

        <div className="w-full overflow-x-auto">
          <table
            className="w-full border-collapse text-left text-sm font-montserrat"
            aria-label="Tabel Usulan Proposal Aktif Dosen"
          >
            <thead>
              <tr className="bg-[#EAF3FA] border-b-2 border-[#C9D3DF]">
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] w-[18%]"
                >
                  Kode & Skema
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] w-[46%]"
                >
                  Judul Usulan Proposal
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] w-[20%]"
                >
                  Status Verifikasi
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-6 text-[11px] font-bold uppercase tracking-[0.5px] text-[#043975] text-right w-[16%]"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-xs text-[#52647A]">
                    Memuat daftar usulan...
                  </td>
                </tr>
              ) : aktif.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-xs text-[#52647A]">
                    Belum ada usulan proposal yang diajukan.
                  </td>
                </tr>
              ) : aktif.map((prop) => (
                <tr
                  key={prop.id}
                  className="hover:bg-[#F8FAFD] transition-colors"
                >
                  <td className="py-4 px-6 align-middle">
                    <strong className="text-[#043975] text-[13px] block">
                      {prop.code}
                    </strong>
                    <span className="text-[12px] text-[#52647A] block mt-0.5">
                      {prop.scheme}
                    </span>
                  </td>

                  <td className="py-4 px-6 align-middle">
                    <span className="font-semibold text-[#043975] text-[13px] leading-snug block">
                      {prop.title}
                    </span>
                    <span className="text-[11px] text-[#52647A] block mt-1">
                      {prop.members}
                    </span>
                  </td>

                  <td className="py-4 px-6 align-middle">
                    <StatusBadge variant={prop.statusVariant}>
                      {prop.statusText}
                    </StatusBadge>
                    <span className="text-[12px] text-[#52647A] block mt-0.5">
                      {prop.statusSub}
                    </span>
                  </td>

                  <td className="py-4 px-6 align-middle text-right">
                    <Link
                      href={prop.actionHref}
                      className="inline-flex items-center px-3.5 py-1.5 border border-[#043975] text-[#043975] hover:bg-[#EAF3FA] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow-2xs"
                    >
                      {prop.actionLabel}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
