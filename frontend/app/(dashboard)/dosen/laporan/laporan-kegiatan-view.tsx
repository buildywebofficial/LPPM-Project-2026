"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Send,
  FileCheck2,
  CheckCircle2,
  ExternalLink,
  Info,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  FUNDED_PROPOSALS,
  type FundedProposalReport,
} from "@/lib/data/dosen-laporan-data";
import {
  laporanKemajuanSchema,
  laporanAkhirSchema,
  type LaporanKemajuanFormValues,
  type LaporanAkhirFormValues,
} from "@/lib/schemas/laporan";
import { cn } from "@/lib/utils";

const LAPORAN_NETRAL: FundedProposalReport = {
  code: "", title: "Memuat data usulan yang didanai…", scheme: "—",
  category: "Penelitian", fundingSource: "—", approvedBudget: "—",
  kemajuan: { driveLink: "", notes: "", status: "—", statusVariant: "info" },
  akhir: { driveLink: "", notes: "", status: "—", statusVariant: "info" },
};

export function LaporanKegiatanView() {
  const [selectedCode, setSelectedCode] = React.useState<string>("");
  const [laporanList, setLaporanList] =
    React.useState<FundedProposalReport[]>([]);
  const [idMap, setIdMap] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState<boolean>(true);

  // Proposal milik dosen yang didanai (LOLOS/SELESAI) + link laporan asli.
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100");
        const b = await r.json();
        if (batal || b?.status !== "success") return;
        const props = (b.data?.proposals ?? []).filter((p: any) =>
          ["LOLOS", "SELESAI"].includes(p.status)
        ) as Array<Record<string, any>>;
        if (!props.length) return;

        const rupiah = (n: any) =>
          n ? `Rp${Number(n).toLocaleString("id-ID")}` : "—";
        const map: Record<string, string> = {};
        const daftar = props.map((p) => {
          const code = String(p.id).slice(0, 8).toUpperCase();
          map[code] = p.id;
          const adaK = !!p.linkLaporanKemajuan;
          const adaA = !!p.linkLaporanAkhir;
          return {
            code,
            title: p.judul ?? "",
            scheme: p.jenis ?? "—",
            category: (p.jenis === "PENGABDIAN" ? "Pengabdian" : p.jenis === "KKN" ? "KKN" : "Penelitian") as FundedProposalReport["category"],
            fundingSource: p.sumberDana || "Hibah Internal",
            approvedBudget: rupiah(p.anggaran),
            kemajuan: {
              driveLink: p.linkLaporanKemajuan || "",
              notes: "",
              status: adaK ? "Terkirim" : "Belum ada",
              statusVariant: (adaK ? "success" : "warning") as "success" | "warning",
            },
            akhir: {
              driveLink: p.linkLaporanAkhir || "",
              notes: "",
              status: adaA ? "Terkirim" : "Belum ada",
              statusVariant: (adaA ? "success" : "warning") as "success" | "warning",
            },
          } as FundedProposalReport;
        });
        if (batal) return;
        setLaporanList(daftar);
        setIdMap(map);
        setSelectedCode((prev) =>
          daftar.some((d) => d.code === prev) ? prev : daftar[0].code
        );
      } catch {
        /* biarkan kosong */
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, []);

  const currentProposal = React.useMemo(() => {
    return (
      laporanList.find((p) => p.code === selectedCode) ||
      laporanList[0] ||
      LAPORAN_NETRAL
    );
  }, [selectedCode, laporanList]);

  // Modal feedback state
  const [modalState, setModalState] = React.useState<{
    isOpen: boolean;
    title: string;
    message: string;
  }>({
    isOpen: false,
    title: "",
    message: "",
  });

  // Form 1: Kemajuan (50%)
  const formKemajuan = useForm<LaporanKemajuanFormValues>({
    resolver: zodResolver(laporanKemajuanSchema),
    defaultValues: {
      laporanDriveLink: currentProposal.kemajuan.driveLink,
      catatanKemajuan: currentProposal.kemajuan.notes,
    },
  });

  // Form 2: Akhir (100%)
  const formAkhir = useForm<LaporanAkhirFormValues>({
    resolver: zodResolver(laporanAkhirSchema),
    defaultValues: {
      laporanAkhirDriveLink: currentProposal.akhir.driveLink,
      catatanAkhir: currentProposal.akhir.notes,
    },
  });

  // Update form values saat memilih proposal berbeda
  React.useEffect(() => {
    formKemajuan.reset({
      laporanDriveLink: currentProposal.kemajuan.driveLink,
      catatanKemajuan: currentProposal.kemajuan.notes,
    });
    formAkhir.reset({
      laporanAkhirDriveLink: currentProposal.akhir.driveLink,
      catatanAkhir: currentProposal.akhir.notes,
    });
  }, [currentProposal, formKemajuan, formAkhir]);

  const kirimLaporan = async (jenis: "kemajuan" | "akhir", driveLink: string) => {
    const id = idMap[currentProposal.code];
    if (!id) {
      setModalState({ isOpen: true, title: "Gagal", message: "Proposal tidak ditemukan." });
      return;
    }
    try {
      const payload = jenis === "kemajuan" ? { kemajuan: driveLink } : { akhir: driveLink };
      const res = await fetch(`/api/proposal/${id}/laporan`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (body?.status !== "success") {
        setModalState({
          isOpen: true,
          title: "Gagal Mengirim",
          message: body?.detail ?? `Status ${res.status}`,
        });
        return;
      }
      const isKemajuan = jenis === "kemajuan";
      setModalState({
        isOpen: true,
        title: isKemajuan ? "Laporan Kemajuan Terkirim" : "Laporan Akhir Terkirim",
        message: `Tautan laporan ${isKemajuan ? "kemajuan 50%" : "akhir 100%"} untuk proposal ${currentProposal.code} tersimpan di sistem.`,
      });
      setLaporanList((prev) =>
        prev.map((p) =>
          p.code === currentProposal.code
            ? {
                ...p,
                [jenis]: {
                  ...p[jenis],
                  driveLink,
                  status: "Terkirim",
                  statusVariant: "success" as const,
                },
              }
            : p
        )
      );
    } catch (e) {
      setModalState({ isOpen: true, title: "Gagal", message: String(e).slice(0, 120) });
    }
  };

  const onSubmitKemajuan = (data: LaporanKemajuanFormValues) =>
    kirimLaporan("kemajuan", data.laporanDriveLink);

  const onSubmitAkhir = (data: LaporanAkhirFormValues) =>
    kirimLaporan("akhir", data.laporanAkhirDriveLink);

  if (loading) {
    return (
      <div className="py-12 text-center font-montserrat text-sm text-[#52647A]">
        Memuat daftar proposal yang didanai...
      </div>
    );
  }

  if (laporanList.length === 0) {
    return (
      <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[900px] mx-auto w-full">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
            Laporan Kegiatan (Kemajuan 50% & Akhir 100%)
          </h1>
        </div>
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-8 text-center shadow-xs flex flex-col items-center gap-3">
          <FileCheck2 className="w-10 h-10 text-[#043975]" />
          <h2 className="text-base font-bold text-[#043975]">
            Belum Ada Usulan Berstatus Didanai (LOLOS / SELESAI)
          </h2>
          <p className="text-xs text-[#52647A] max-w-md leading-relaxed">
            Pengisian tautan laporan kemajuan dan laporan akhir hanya tersedia untuk proposal Anda yang telah berstatus LOLOS atau SELESAI.
          </p>
          <Link
            href="/dosen/proposal"
            className="mt-2 px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Lihat Daftar Proposal Saya
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[1360px] mx-auto w-full">
      {/* Header Halaman */}
      <div>
        <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
          Laporan Kegiatan (Kemajuan 50% & Akhir 100%)
        </h1>
        <p className="text-[13px] text-[#52647A] mt-1">
          Kelola dan unggah tautan dokumen laporan kemajuan pelaksanaan serta
          laporan pertanggungjawaban akhir kegiatan hibah.
        </p>
      </div>

      {/* Strip Pemilihan Proposal yang Sedang Berjalan */}
      <section
        aria-label="Pemilihan Usulan"
        className="bg-white border border-[#C9D3DF] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6"
      >
        <div className="flex flex-col gap-1.5 flex-1">
          <label
            htmlFor="select_proposal"
            className="text-[12px] font-bold text-[#043975] uppercase tracking-wide"
          >
            Pilih Usulan yang Sedang Didanai
          </label>
          <select
            id="select_proposal"
            value={selectedCode}
            onChange={(e) => setSelectedCode(e.target.value)}
            className="w-full text-[13px] font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-lg px-3.5 py-2.5 outline-none focus:border-[#0384D6] transition-colors cursor-pointer"
          >
            {laporanList.map((p) => (
              <option key={p.code} value={p.code}>
                {p.code} · {p.title} ({p.category})
              </option>
            ))}
          </select>
        </div>

        {/* Badge Status Pendanaan */}
        <div className="flex items-center gap-6 self-end md:self-center shrink-0 border-t md:border-t-0 md:border-l border-[#E4E9F0] pt-4 md:pt-0 md:pl-6">
          <div className="flex flex-col gap-0.5 text-right">
            <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
              Jenis Pendanaan
            </span>
            <span className="text-[14px] font-bold text-[#043975]">
              {currentProposal.fundingSource}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 text-right">
            <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wide">
              Total Anggaran Disetujui
            </span>
            <span className="text-[15px] font-bold text-[#166534]">
              {currentProposal.approvedBudget}
            </span>
          </div>
        </div>
      </section>

      {/* Form 1: Laporan Kemajuan 50% (Monev) */}
      <section
        aria-label="Laporan Kemajuan 50%"
        className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden"
      >
        <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA] flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-[14px] font-bold text-[#043975] uppercase tracking-wide">
            1. Unggah Berkas Laporan Kemajuan 50% (Monev)
          </h2>
          <span className="text-[12px] font-medium text-[#52647A]">
            Monev Tengah Periode
          </span>
        </div>

        <form
          onSubmit={formKemajuan.handleSubmit(onSubmitKemajuan)}
          className="p-6 flex flex-col gap-5"
        >
          {/* Tautan Dokumen Google Drive */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="laporanDriveLink"
              className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide"
            >
              Tautan Google Drive Laporan Kemajuan 50% (PDF){" "}
              <span className="text-[#B42318]">*</span>
            </label>
            <input
              id="laporanDriveLink"
              type="url"
              {...formKemajuan.register("laporanDriveLink")}
              placeholder="https://drive.google.com/file/d/..."
              className={cn(
                "w-full text-[13px] px-3.5 py-2.5 border rounded-lg bg-white text-[#172B43] outline-none transition-all font-montserrat",
                formKemajuan.formState.errors.laporanDriveLink
                  ? "border-[#B42318] focus:border-[#B42318] ring-2 ring-[#B42318]/15"
                  : "border-[#C9D3DF] focus:border-[#0384D6]"
              )}
            />
            {formKemajuan.formState.errors.laporanDriveLink ? (
              <span className="text-[11px] text-[#B42318] font-medium">
                {formKemajuan.formState.errors.laporanDriveLink.message}
              </span>
            ) : (
              <span className="text-[11px] text-[#52647A] leading-relaxed">
                Format naskah kemajuan mencakup: Realisasi kegiatan lapangan 50%,
                rekapitulasi penggunaan anggaran, dokumentasi pelaksanaan, dan
                draf artikel luaran.
              </span>
            )}
          </div>

          {/* Ringkasan Capaian */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="catatanKemajuan"
              className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide"
            >
              Ringkasan Capaian Indikator Kinerja & Luaran Antara (50%)
            </label>
            <textarea
              id="catatanKemajuan"
              rows={3}
              {...formKemajuan.register("catatanKemajuan")}
              placeholder="Tuliskan ringkasan perkembangan target luaran (draf submit jurnal, draft hak cipta, dsb)..."
              className={cn(
                "w-full text-[13px] p-3.5 border rounded-lg bg-white text-[#172B43] outline-none transition-all resize-y font-montserrat",
                formKemajuan.formState.errors.catatanKemajuan
                  ? "border-[#B42318] focus:border-[#B42318] ring-2 ring-[#B42318]/15"
                  : "border-[#C9D3DF] focus:border-[#0384D6]"
              )}
            />
            {formKemajuan.formState.errors.catatanKemajuan && (
              <span className="text-[11px] text-[#B42318] font-medium">
                {formKemajuan.formState.errors.catatanKemajuan.message}
              </span>
            )}
          </div>

          {/* Action Button */}
          <div className="flex justify-end pt-3 border-t border-[#E4E9F0]">
            <button
              type="submit"
              disabled={formKemajuan.formState.isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{formKemajuan.formState.isSubmitting ? "Menyimpan..." : "Kirim Laporan Kemajuan (50%)"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Form 2: Laporan Akhir 100% (Pertanggungjawaban Final) */}
      <section
        aria-label="Laporan Akhir 100%"
        className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden"
      >
        <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA] flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-[14px] font-bold text-[#043975] uppercase tracking-wide">
            2. Unggah Berkas Laporan Akhir 100% (Pertanggungjawaban Final)
          </h2>
          <span className="text-[12px] font-medium text-[#52647A]">
            Tahap Penutupan Hibah & Penyerahan Luaran
          </span>
        </div>

        <form
          onSubmit={formAkhir.handleSubmit(onSubmitAkhir)}
          className="p-6 flex flex-col gap-5"
        >
          {/* Tautan Dokumen Google Drive */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="laporanAkhirDriveLink"
              className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide"
            >
              Tautan Google Drive Laporan Akhir 100% (PDF){" "}
              <span className="text-[#B42318]">*</span>
            </label>
            <input
              id="laporanAkhirDriveLink"
              type="url"
              {...formAkhir.register("laporanAkhirDriveLink")}
              placeholder="https://drive.google.com/file/d/..."
              className={cn(
                "w-full text-[13px] px-3.5 py-2.5 border rounded-lg bg-white text-[#172B43] outline-none transition-all font-montserrat",
                formAkhir.formState.errors.laporanAkhirDriveLink
                  ? "border-[#B42318] focus:border-[#B42318] ring-2 ring-[#B42318]/15"
                  : "border-[#C9D3DF] focus:border-[#0384D6]"
              )}
            />
            {formAkhir.formState.errors.laporanAkhirDriveLink ? (
              <span className="text-[11px] text-[#B42318] font-medium">
                {formAkhir.formState.errors.laporanAkhirDriveLink.message}
              </span>
            ) : (
              <span className="text-[11px] text-[#52647A] leading-relaxed">
                Format laporan akhir lengkap mencakup: Naskah laporan
                pertanggungjawaban final 100%, rekapitulasi SPJ penggunaan dana
                total 100%, bukti publikasi ilmiah/prosiding/HKI, dan poster
                kegiatan.
              </span>
            )}
          </div>

          {/* Ringkasan Realisasi Luaran Akhir */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="catatanAkhir"
              className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide"
            >
              Ringkasan Realisasi Luaran Akhir & Bukti Capaian (100%)
            </label>
            <textarea
              id="catatanAkhir"
              rows={3}
              {...formAkhir.register("catatanAkhir")}
              placeholder="Tuliskan status final publikasi luaran wajib (misal: Accepted di Jurnal SINTA 3, nomor permohonan HKI EC002026...)..."
              className={cn(
                "w-full text-[13px] p-3.5 border rounded-lg bg-white text-[#172B43] outline-none transition-all resize-y font-montserrat",
                formAkhir.formState.errors.catatanAkhir
                  ? "border-[#B42318] focus:border-[#B42318] ring-2 ring-[#B42318]/15"
                  : "border-[#C9D3DF] focus:border-[#0384D6]"
              )}
            />
            {formAkhir.formState.errors.catatanAkhir && (
              <span className="text-[11px] text-[#B42318] font-medium">
                {formAkhir.formState.errors.catatanAkhir.message}
              </span>
            )}
          </div>

          {/* Action Button */}
          <div className="flex justify-end pt-3 border-t border-[#E4E9F0]">
            <button
              type="submit"
              disabled={formAkhir.formState.isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{formAkhir.formState.isSubmitting ? "Menyimpan..." : "Kirim Laporan Akhir (100%)"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Modal Dialog Feedback */}
      {modalState.isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#043975]/45 backdrop-blur-[2px] p-4"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-2xl max-w-[480px] w-full p-6 sm:p-7 shadow-lg flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#EAF5EF] text-[#176443] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-[16px] font-bold text-[#043975]">
                {modalState.title}
              </h3>
            </div>

            <p className="text-[13px] text-[#52647A] leading-relaxed">
              {modalState.message}
            </p>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() =>
                  setModalState((prev) => ({ ...prev, isOpen: false }))
                }
                className="px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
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

