"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Plus,
  Search,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  BookOpen,
  Award,
  Globe,
  X,
  Lock,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  type LuaranItem,
  type LuaranKategori,
  type LuaranStatus,
} from "@/lib/data/dosen-luaran-data";
import { luaranSchema, type LuaranFormValues } from "@/lib/schemas/luaran";
import { cn } from "@/lib/utils";

const PETA_KATEGORI: Record<string, LuaranKategori> = {
  jurnal: "jurnal", hki: "hki", prosiding: "prosiding", buku: "buku",
};

export function LuaranPublikasiView() {
  const [opsi, setOpsi] = React.useState<{ code: string; title: string; id: string }[]>([]);
  const [luaranList, setLuaranList] = React.useState<LuaranItem[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");

  // Data asli: luaran milik dosen + daftar proposal sebagai pilihan form.
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [rL, rP] = await Promise.all([
          fetch("/api/luaran"),
          fetch("/api/proposal?per=100"),
        ]);
        const bL = await rL.json();
        const bP = await rP.json();
        if (batal) return;

        if (bP?.status === "success" && Array.isArray(bP.data?.proposals) && bP.data.proposals.length) {
          const baru = (bP.data.proposals as Array<Record<string, any>>).map((p) => ({
            code: String(p.id).slice(0, 8).toUpperCase(),
            title: p.judul ?? "",
            id: p.id,
          }));
          setOpsi(baru);
        }

        if (bL?.status !== "success" || !Array.isArray(bL.data?.luaran)) return;
        const daftar = (bL.data.luaran as Array<Record<string, any>>).map((l) => {
          const ft = (l.fieldTambahan || {}) as Record<string, any>;
          const kat = PETA_KATEGORI[String(ft.kategori)] ?? "jurnal";
          const stRaw = String(ft.status || "menunggu");
          const mappedStatus: LuaranItem["status"] =
            stRaw === "valid" ? "valid" : stRaw === "revision" ? "revision" : "pending";
          const statusText =
            mappedStatus === "valid"
              ? "Valid"
              : mappedStatus === "revision"
                ? "Perlu Perbaikan"
                : "Menunggu Validasi";
          const statusVariant: LuaranItem["statusVariant"] =
            mappedStatus === "valid"
              ? "success"
              : mappedStatus === "revision"
                ? "danger"
                : "warning";
          return {
            id: l.id,
            kategori: kat,
            kategoriLabel: ft.kategoriLabel || "Karya Ilmiah",
            judul: ft.judul || l.proposal?.judul || "",
            proposalCode: String(l.proposal?.id ?? "").slice(0, 8).toUpperCase(),
            proposalTitle: l.proposal?.judul || "",
            penerbitOrReg: l.namaJurnal || ft.penerbit || "—",
            detailPenerbit: l.tahun ? String(l.tahun) : "—",
            buktiUrl: ft.buktiUrl || "",
            buktiLabel: "Dokumen Bukti",
            status: mappedStatus,
            statusText,
            statusVariant,
            penulis: ft.penulis || "—",
            peran: ft.peran || "—",
            verifikasiNotes: ft.catatanRevisi || undefined,
            submittedAt: l.createdAt
              ? new Date(l.createdAt).toLocaleDateString("id-ID",
                  { day: "numeric", month: "short", year: "numeric" })
              : "—",
          } as LuaranItem;
        });
        if (!batal) setLuaranList(daftar);
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);
  const [kategoriFilter, setKategoriFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsAddModalOpen(false);
        setSelectedForDetail(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // State Modal
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [activeCategoryTab, setActiveCategoryTab] = React.useState<LuaranKategori>("jurnal");
  const [selectedForDetail, setSelectedForDetail] = React.useState<LuaranItem | null>(null);
  const [editingItem, setEditingItem] = React.useState<LuaranItem | null>(null);

  // Toast feedback state
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Form registration
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<LuaranFormValues>({
    resolver: zodResolver(luaranSchema),
    defaultValues: {
      proposalId: opsi[0]?.code ?? "",
      kategori: "jurnal",
      judul: "",
      penulis: "",
      peran: "Penulis Korespondensi (Corresponding Author)",
      akreditasiSinta: "SINTA 2",
      statusPublikasi: "Published",
      gdriveUrl: "",
    },
  });

  // Filter logic
  const filteredLuaran = React.useMemo(() => {
    return luaranList.filter((item) => {
      const matchSearch =
        searchQuery === "" ||
        item.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.penerbitOrReg.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.proposalCode.toLowerCase().includes(searchQuery.toLowerCase());

      const matchKategori =
        kategoriFilter === "all" || item.kategori === kategoriFilter;

      const matchStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchSearch && matchKategori && matchStatus;
    });
  }, [luaranList, searchQuery, kategoriFilter, statusFilter]);

  // Metrics
  const stats = React.useMemo(() => {
    const total = luaranList.length;
    const valid = luaranList.filter((i) => i.status === "valid").length;
    const pending = luaranList.filter((i) => i.status === "pending").length;
    const revision = luaranList.filter((i) => i.status === "revision").length;
    return { total, valid, pending, revision };
  }, [luaranList]);

  const openAddModal = (itemToEdit?: LuaranItem) => {
    if (itemToEdit) {
      setEditingItem(itemToEdit);
      setActiveCategoryTab(itemToEdit.kategori);
      setValue("kategori", itemToEdit.kategori);
      setValue("proposalId", itemToEdit.proposalCode);
      setValue("judul", itemToEdit.judul);
      setValue("penulis", itemToEdit.penulis);
      setValue("peran", itemToEdit.peran);
      setValue("gdriveUrl", itemToEdit.buktiUrl);
    } else {
      setEditingItem(null);
      reset({
        proposalId: opsi[0]?.code ?? "",
        kategori: "jurnal",
        judul: "",
        penulis: "",
        peran: "Penulis Korespondensi (Corresponding Author)",
        akreditasiSinta: "SINTA 2",
        statusPublikasi: "Published",
        gdriveUrl: "",
      });
      setActiveCategoryTab("jurnal");
    }
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
    setEditingItem(null);
  };

  const onSubmit = async (data: LuaranFormValues) => {
    const matchedProposal = opsi.find(
      (p) => p.code === data.proposalId
    );

    let penerbitOrReg = data.namaJurnal || data.noPencatatan || data.namaKonferensi || data.penerbitBuku || "Penerbit Terdaftar";
    let detailPenerbit = data.volumeEdisi || data.tahunHki || data.isbnProsiding || data.isbnBuku || "";
    let katLabel = "Jurnal Ilmiah";
    if (data.kategori === "hki") katLabel = "HKI Hak Cipta";
    if (data.kategori === "prosiding") katLabel = "Prosiding Konferensi";
    if (data.kategori === "buku") katLabel = "Buku / Modul";
    const tahunAngka = Number(data.tahunHki || "") || new Date().getFullYear();

    if (editingItem) {
      // Update item yang perlu perbaikan ke backend
      try {
        const res = await fetch(`/api/luaran/${editingItem.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            judul: data.judul,
            kategori: data.kategori,
            kategoriLabel: katLabel,
            namaJurnal: data.namaJurnal || null,
            tahun: tahunAngka,
            penerbit: penerbitOrReg,
            penulis: data.penulis,
            peran: data.peran,
            buktiUrl: data.gdriveUrl,
            akreditasiSinta: data.akreditasiSinta || null,
            jenisHki: data.jenisHki || null,
            noPencatatan: data.noPencatatan || null,
            namaKonferensi: data.namaKonferensi || null,
            isbnProsiding: data.isbnProsiding || null,
            penerbitBuku: data.penerbitBuku || null,
            isbnBuku: data.isbnBuku || null,
          }),
        });
        const body = await res.json().catch(() => null);
        if (!res.ok || body?.status !== "success") {
          showToast(body?.detail ?? `Gagal memperbarui luaran (status ${res.status})`);
          return;
        }
        setLuaranList((prev) =>
          prev.map((item) =>
            item.id === editingItem.id
              ? {
                  ...item,
                  judul: data.judul,
                  kategori: data.kategori,
                  kategoriLabel: katLabel,
                  penerbitOrReg,
                  detailPenerbit: detailPenerbit || String(tahunAngka),
                  penulis: data.penulis,
                  peran: data.peran,
                  buktiUrl: data.gdriveUrl,
                  status: "pending",
                  statusText: "Menunggu Validasi",
                  statusVariant: "warning",
                  verifikasiNotes: "Berkas revisi telah diunggah oleh dosen, menunggu verifikasi LPPM.",
                }
              : item
          )
        );
        showToast("Pembaruan berkas luaran berhasil dikirim ke LPPM.");
      } catch (e) {
        showToast(`Gagal menyimpan pembaruan: ${String(e).slice(0, 100)}`);
        return;
      }
    } else {
      const newItem: LuaranItem = {
        id: String(Date.now()),
        kategori: data.kategori,
        kategoriLabel: katLabel,
        judul: data.judul,
        proposalCode: data.proposalId,
        proposalTitle: matchedProposal?.title || "",
        penerbitOrReg,
        detailPenerbit: detailPenerbit || String(tahunAngka),
        buktiUrl: data.gdriveUrl,
        buktiLabel: "Dokumen Bukti",
        status: "pending",
        statusText: "Menunggu Validasi",
        statusVariant: "warning",
        penulis: data.penulis,
        peran: data.peran,
        submittedAt: "Hari ini",
        verifikasiNotes: "Karya luaran baru didaftarkan, dalam antrean verifikasi Admin LPPM.",
      };

      // Simpan ke backend (proposalId = UUID asli dari daftar opsi).
      const uuid = (opsi as Array<{ code: string; title: string; id?: string }>)
        .find((o) => o.code === data.proposalId)?.id;
      try {
        const res = await fetch("/api/luaran", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            proposalId: uuid,
            judul: data.judul,
            kategori: data.kategori,
            kategoriLabel: katLabel,
            namaJurnal: data.namaJurnal || null,
            tahun: tahunAngka,
            penerbit: penerbitOrReg,
            penulis: data.penulis,
            peran: data.peran,
            buktiUrl: data.gdriveUrl,
            akreditasiSinta: data.akreditasiSinta || null,
            jenisHki: data.jenisHki || null,
            noPencatatan: data.noPencatatan || null,
            namaKonferensi: data.namaKonferensi || null,
            isbnProsiding: data.isbnProsiding || null,
            penerbitBuku: data.penerbitBuku || null,
            isbnBuku: data.isbnBuku || null,
            status: "menunggu",
          }),
        });
        const body = await res.json().catch(() => null);
        if (!res.ok || body?.status !== "success") {
          showToast(body?.detail ?? `Pendaftaran ditolak (status ${res.status})`);
          return;
        }
        if (body.data?.luaran?.id) newItem.id = body.data.luaran.id;
      } catch (e) {
        showToast(`Gagal menyimpan: ${String(e).slice(0, 100)}`);
        return;
      }

      setLuaranList((prev) => [newItem, ...prev]);
      showToast("Luaran baru berhasil didaftarkan dan menunggu verifikasi.");
    }

    closeAddModal();
  };

  return (
    <div className="flex flex-col gap-6 pb-16 font-montserrat max-w-[1360px] mx-auto w-full">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
            Pencatatan Luaran Riset, Publikasi & HKI
          </h1>
          <p className="text-[13px] text-[#52647A] mt-1 max-w-3xl">
            Daftarkan artikel jurnal ilmiah terindeks SINTA/Scopus, prosiding
            seminar internasional, serta sertifikat Hak Cipta (HKI) sebagai
            pemenuhan kewajiban hibah penelitian dan pengabdian.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAddModal()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors shadow-xs shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Daftarkan Luaran Baru</span>
        </button>
      </div>

      {/* Ringkasan Metrik Luaran (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#52647A]">
              Total Terdaftar
            </span>
            <BookOpen className="w-5 h-5 text-[#0384D6]" />
          </div>
          <div className="my-2">
            <span className="text-[28px] font-bold text-[#043975]">
              {stats.total}
            </span>
          </div>
          <span className="text-[12px] text-[#52647A]">
            Semua karya luaran dosen tercatat
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#52647A]">
              Terverifikasi Valid
            </span>
            <CheckCircle2 className="w-5 h-5 text-[#176443]" />
          </div>
          <div className="my-2">
            <span className="text-[28px] font-bold text-[#176443]">
              {stats.valid}
            </span>
          </div>
          <span className="text-[12px] text-[#52647A]">
            Disetujui Admin LPPM & Reviewer
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#52647A]">
              Menunggu Validasi
            </span>
            <Clock className="w-5 h-5 text-[#FFBF1B]" />
          </div>
          <div className="my-2">
            <span className="text-[28px] font-bold text-[#043975]">
              {stats.pending}
            </span>
          </div>
          <span className="text-[12px] text-[#52647A]">
            Sedang ditinjau oleh Admin LPPM
          </span>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#52647A]">
              Perlu Perbaikan
            </span>
            <AlertTriangle className="w-5 h-5 text-[#B42318]" />
          </div>
          <div className="my-2">
            <span className="text-[28px] font-bold text-[#B42318]">
              {stats.revision}
            </span>
          </div>
          <span className="text-[12px] text-[#52647A]">
            Bukti naskah/LoA perlu diunggah ulang
          </span>
        </div>
      </div>

      {/* Filter & Pencarian Bar */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52647A]" />
          <input
            type="text"
            aria-label="Cari judul luaran, nama jurnal, atau nomor HKI"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul luaran, nama jurnal, atau nomor HKI..."
            className="w-full pl-10 pr-4 py-2 text-[13px] bg-white border border-[#C9D3DF] rounded-lg outline-none focus:border-[#026AA7] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <select
            aria-label="Filter Kategori Luaran"
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value)}
            className="text-[12px] font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-lg px-3 py-2 outline-none focus:border-[#026AA7] cursor-pointer"
          >
            <option value="all">Semua Kategori Luaran</option>
            <option value="jurnal">Artikel Jurnal Ilmiah</option>
            <option value="hki">Hak Cipta / Paten (HKI)</option>
            <option value="prosiding">Prosiding Seminar</option>
            <option value="buku">Buku / Modul</option>
          </select>

          <select
            aria-label="Filter Status Validasi Luaran"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-[12px] font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-lg px-3 py-2 outline-none focus:border-[#026AA7] cursor-pointer"
          >
            <option value="all">Semua Status Validasi</option>
            <option value="valid">Terverifikasi Valid</option>
            <option value="pending">Menunggu Verifikasi</option>
            <option value="revision">Perlu Perbaikan</option>
          </select>
        </div>
      </div>

      {/* Tabel Luaran */}
      <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 sm:px-6 py-4 border-b border-[#C9D3DF] bg-[#EAF3FA] flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-[#043975] uppercase tracking-wide">
            Daftar Luaran Penelitian & Pengabdian
          </h2>
          <span className="text-[12px] font-medium text-[#52647A]">
            Menampilkan {filteredLuaran.length} luaran
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#C9D3DF] bg-[#F4F6F9] text-[11px] font-bold text-[#043975] uppercase tracking-wider">
                <th className="py-3 px-4 text-center w-12">No</th>
                <th className="py-3 px-4 w-40">Kategori</th>
                <th className="py-3 px-4">Judul Luaran & Proposal Terkait</th>
                <th className="py-3 px-4 w-56">Penerbit / Registrasi</th>
                <th className="py-3 px-4 w-44 whitespace-nowrap">Bukti Dokumen</th>
                <th className="py-3 px-4 w-40">Status LPPM</th>
                <th className="py-3 px-4 text-center w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {filteredLuaran.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#52647A]">
                    Tidak ditemukan data luaran yang sesuai kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredLuaran.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F8FAFD] transition-colors"
                  >
                    <td className="py-4 px-4 text-center font-bold text-[#52647A]">
                      {idx + 1}
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold text-[#043975] text-[12px]">
                        {item.kategoriLabel}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-[#043975] leading-snug">
                        {item.judul}
                      </div>
                      <div className="text-[11px] text-[#52647A] mt-1">
                        Terkait Usulan:{" "}
                        <strong className="text-[#172B43]">
                          {item.proposalCode}
                        </strong>{" "}
                        · {item.proposalTitle}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-[12px] text-[#043975]">
                        {item.penerbitOrReg}
                      </div>
                      <div className="text-[11px] text-[#52647A] mt-0.5">
                        {item.detailPenerbit}
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <a
                        href={item.buktiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#EAF3FA] border border-[#C9D3DF] text-[#043975] text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0 text-[#043975]" />
                        <span>{item.buktiLabel}</span>
                      </a>
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge variant={item.statusVariant}>
                        {item.statusText}
                      </StatusBadge>
                    </td>
                    <td className="py-4 px-4 text-center">
                      {item.status === "revision" ? (
                        <button
                          type="button"
                          onClick={() => openAddModal(item)}
                          className="px-3 py-1.5 bg-[#B42318] hover:bg-[#921C13] text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                        >
                          Perbaiki
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedForDetail(item)}
                          className="px-3 py-1.5 bg-white hover:bg-[#EAF3FA] border border-[#043975] text-[#043975] text-[11px] font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          Detail
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Daftarkan / Perbaiki Luaran */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#043975]/45 backdrop-blur-[2px] p-4 overflow-y-auto"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 px-6 border-b border-[#C9D3DF] flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="text-[16px] font-bold text-[#043975]">
                {editingItem ? "Perbaiki Dokumen Luaran" : "Daftarkan Luaran Baru"}
              </h3>
              <button
                type="button"
                onClick={closeAddModal}
                className="text-[#52647A] hover:text-[#043975] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 flex flex-col gap-4">
              {/* Notice Box Jika Mode Perbaikan */}
              {editingItem && editingItem.verifikasiNotes && (
                <div className="bg-[#FDEDEA] border border-[#F7B5A9] rounded-xl p-3.5 text-[12px] text-[#B42318] flex flex-col gap-1">
                  <strong className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Catatan Koreksi dari Verifikator LPPM:
                  </strong>
                  <p className="leading-relaxed">{editingItem.verifikasiNotes}</p>
                </div>
              )}

              {/* Usulan Terkait */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide">
                  Usulan Kegiatan Terkait <span className="text-[#B42318]">*</span>
                </label>
                <select
                  {...register("proposalId")}
                  className="w-full text-[13px] font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-lg px-3 py-2 outline-none focus:border-[#0384D6]"
                >
                  {opsi.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.code} · {p.title}
                    </option>
                  ))}
                </select>
                {errors.proposalId && (
                  <span className="text-[11px] text-[#B42318]">
                    {errors.proposalId.message}
                  </span>
                )}
              </div>

              {/* Kategori Tabs */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide">
                  Kategori Luaran yang Didaftarkan
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: "jurnal", label: "Jurnal Ilmiah" },
                      { id: "hki", label: "Hak Cipta (HKI)" },
                      { id: "prosiding", label: "Prosiding" },
                      { id: "buku", label: "Buku / Modul" },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveCategoryTab(cat.id);
                        setValue("kategori", cat.id);
                      }}
                      className={cn(
                        "py-2 px-3 text-xs font-bold rounded-lg border transition-all text-center cursor-pointer",
                        activeCategoryTab === cat.id
                          ? "bg-[#043975] text-white border-[#043975]"
                          : "bg-white text-[#52647A] border-[#C9D3DF] hover:border-[#0384D6]"
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Judul Luaran */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide">
                  Judul Karya / Naskah / Ciptaan <span className="text-[#B42318]">*</span>
                </label>
                <input
                  type="text"
                  {...register("judul")}
                  placeholder="Masukkan judul lengkap publikasi atau nama ciptaan..."
                  className="w-full text-[13px] px-3.5 py-2 border rounded-lg bg-white border-[#C9D3DF] focus:border-[#0384D6] outline-none"
                />
                {errors.judul && (
                  <span className="text-[11px] text-[#B42318]">
                    {errors.judul.message}
                  </span>
                )}
              </div>

              {/* Tim Penulis & Peran */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide">
                    Tim Penulis / Pencipta <span className="text-[#B42318]">*</span>
                  </label>
                  <input
                    type="text"
                    {...register("penulis")}
                    placeholder="Contoh: Dr. Bambang Irawan, M.Kom."
                    className="w-full text-[13px] px-3.5 py-2 border rounded-lg bg-white border-[#C9D3DF] focus:border-[#0384D6] outline-none"
                  />
                  {errors.penulis && (
                    <span className="text-[11px] text-[#B42318]">
                      {errors.penulis.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide">
                    Peran Dosen Pengusul <span className="text-[#B42318]">*</span>
                  </label>
                  <select
                    {...register("peran")}
                    className="w-full text-[13px] text-[#043975] bg-white border border-[#C9D3DF] rounded-lg px-3 py-2 outline-none focus:border-[#0384D6]"
                  >
                    <option value="Penulis Pertama">Penulis Pertama (First Author)</option>
                    <option value="Penulis Korespondensi (Corresponding Author)">
                      Penulis Korespondensi (Corresponding Author)
                    </option>
                    <option value="Penulis Anggota">Penulis Anggota (Co-Author)</option>
                    <option value="Pencipta Utama">Pencipta Utama (HKI / Paten)</option>
                  </select>
                </div>
              </div>

              {/* Conditional Section: Jurnal */}
              {activeCategoryTab === "jurnal" && (
                <div className="p-4 bg-[#F8FAFD] border border-[#E4E9F0] rounded-xl flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-[#52647A] uppercase">
                        Nama Jurnal Ilmiah
                      </label>
                      <input
                        type="text"
                        {...register("namaJurnal")}
                        placeholder="Contoh: Jurnal Sistem Informasi Indonesia (JSII)"
                        className="text-[12px] p-2 bg-white border border-[#C9D3DF] rounded-lg outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-[#52647A] uppercase">
                        Indeks / Akreditasi SINTA
                      </label>
                      <select
                        {...register("akreditasiSinta")}
                        className="text-[12px] p-2 bg-white border border-[#C9D3DF] rounded-lg outline-none"
                      >
                        <option value="SINTA 1">SINTA 1</option>
                        <option value="SINTA 2">SINTA 2</option>
                        <option value="SINTA 3">SINTA 3</option>
                        <option value="SINTA 4">SINTA 4</option>
                        <option value="SINTA 5">SINTA 5</option>
                        <option value="Scopus / WOS">Scopus / WOS</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Section: HKI */}
              {activeCategoryTab === "hki" && (
                <div className="p-4 bg-[#F8FAFD] border border-[#E4E9F0] rounded-xl flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-[#52647A] uppercase">
                        Jenis HKI
                      </label>
                      <select
                        {...register("jenisHki")}
                        className="text-[12px] p-2 bg-white border border-[#C9D3DF] rounded-lg outline-none"
                      >
                        <option value="Hak Cipta (Program Komputer / Aplikasi)">
                          Hak Cipta (Program Komputer / Aplikasi)
                        </option>
                        <option value="Hak Cipta (Buku / Modul)">
                          Hak Cipta (Buku / Modul)
                        </option>
                        <option value="Paten Sederhana">Paten Sederhana</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-[#52647A] uppercase">
                        Nomor Permohonan / EC
                      </label>
                      <input
                        type="text"
                        {...register("noPencatatan")}
                        placeholder="Contoh: EC00202518420"
                        className="text-[12px] p-2 bg-white border border-[#C9D3DF] rounded-lg outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Section: Prosiding */}
              {activeCategoryTab === "prosiding" && (
                <div className="p-4 bg-[#F8FAFD] border border-[#E4E9F0] rounded-xl flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-[#52647A] uppercase">
                        Nama Seminar / Konferensi
                      </label>
                      <input
                        type="text"
                        {...register("namaKonferensi")}
                        placeholder="Contoh: IEEE International Conf..."
                        className="text-[12px] p-2 bg-white border border-[#C9D3DF] rounded-lg outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-[#52647A] uppercase">
                        ISBN / ISSN Prosiding
                      </label>
                      <input
                        type="text"
                        {...register("isbnProsiding")}
                        placeholder="Contoh: 978-1-6654-xxxx"
                        className="text-[12px] p-2 bg-white border border-[#C9D3DF] rounded-lg outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Section: Buku */}
              {activeCategoryTab === "buku" && (
                <div className="p-4 bg-[#F8FAFD] border border-[#E4E9F0] rounded-xl flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-[#52647A] uppercase">
                        Nama Penerbit
                      </label>
                      <input
                        type="text"
                        {...register("penerbitBuku")}
                        placeholder="Contoh: LPPM STIKOM Press"
                        className="text-[12px] p-2 bg-white border border-[#C9D3DF] rounded-lg outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-[#52647A] uppercase">
                        Nomor ISBN
                      </label>
                      <input
                        type="text"
                        {...register("isbnBuku")}
                        placeholder="Contoh: 978-623-90812-4-1"
                        className="text-[12px] p-2 bg-white border border-[#C9D3DF] rounded-lg outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tautan Google Drive Bukti Fisik */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#172B43] uppercase tracking-wide">
                  Tautan Dokumen Bukti Fisik (Google Drive){" "}
                  <span className="text-[#B42318]">*</span>
                </label>
                <input
                  type="url"
                  {...register("gdriveUrl")}
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full text-[13px] px-3.5 py-2 border rounded-lg bg-white border-[#C9D3DF] focus:border-[#0384D6] outline-none"
                />
                {errors.gdriveUrl && (
                  <span className="text-[11px] text-[#B42318]">
                    {errors.gdriveUrl.message}
                  </span>
                )}
                <div className="bg-[#EAF3FA] border border-[#0384D6]/30 rounded-lg p-3 text-[11px] text-[#043975] flex items-start gap-2.5 mt-1 leading-relaxed">
                  <Lock className="w-4 h-4 shrink-0 text-[#0384D6] mt-0.5" />
                  <div>
                    Pastikan akses tautan Google Drive diatur ke Publik (&quot;Siapa saja yang memiliki tautan dapat melihat&quot;) agar berkas bukti dapat diverifikasi oleh LPPM.
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E4E9F0]">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="px-4 py-2 border border-[#C9D3DF] text-[#52647A] hover:bg-[#F4F6F9] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  {editingItem ? "Kirim Pembaruan Berkas" : "Simpan Luaran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Detail Luaran */}
      {selectedForDetail && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#043975]/45 backdrop-blur-[2px] p-4"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-2xl max-w-lg w-full p-6 shadow-xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <h3 className="text-[15px] font-bold text-[#043975]">
                Detail Luaran & Riwayat Verifikasi
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setSelectedForDetail(null)}
                className="text-[#52647A] hover:text-[#043975] p-1 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#52647A] font-semibold">Status Validasi</span>
                <StatusBadge variant={selectedForDetail.statusVariant}>
                  {selectedForDetail.statusText}
                </StatusBadge>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-[#52647A]">Judul Karya:</span>
                <strong className="text-[#172B43] text-[13px] leading-snug">
                  {selectedForDetail.judul}
                </strong>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#E4E9F0]">
                <div>
                  <span className="text-[#52647A] block">Kategori</span>
                  <strong className="text-[#172B43]">{selectedForDetail.kategoriLabel}</strong>
                </div>
                <div>
                  <span className="text-[#52647A] block">Proposal Terkait</span>
                  <strong className="text-[#043975]">{selectedForDetail.proposalCode}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="text-[#52647A] block">Penerbit / Registrasi</span>
                  <strong className="text-[#172B43]">{selectedForDetail.penerbitOrReg}</strong>
                </div>
                <div>
                  <span className="text-[#52647A] block">Peran Dosen</span>
                  <strong className="text-[#172B43]">{selectedForDetail.peran}</strong>
                </div>
              </div>

              {selectedForDetail.verifikasiNotes && (
                <div className="p-3 bg-[#F4F6F9] border border-[#C9D3DF] rounded-lg mt-1">
                  <span className="font-bold text-[#043975] block mb-1">
                    Catatan Verifikasi LPPM:
                  </span>
                  <p className="text-[#172B43] leading-relaxed">
                    {selectedForDetail.verifikasiNotes}
                  </p>
                </div>
              )}

              <div className="pt-2">
                <a
                  href={selectedForDetail.buktiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#EAF3FA] hover:bg-[#D4E8F8] border border-[#0384D6] text-[#043975] font-bold rounded-lg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Berkas Bukti di Google Drive</span>
                </a>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#E4E9F0]">
              <button
                type="button"
                onClick={() => setSelectedForDetail(null)}
                className="px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="bg-[#043975] text-white px-5 py-3.5 rounded-xl shadow-xl flex items-center gap-3 border border-white/20 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-[#9AD4BA] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}

