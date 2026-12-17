"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Download, FileText, RotateCcw, X, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import {

  type DocumentCategory,
  type OfficialDocument,
} from "@/lib/data/document-data";

type PublicDocumentItem = OfficialDocument & { filePath?: string };

export default function DokumenPage() {
  // ✅ Sumber data: API backend RFC 7807 (/api/public/dokumen).
  const [docs, setDocs] = React.useState<PublicDocumentItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const res = await fetch("/api/public/dokumen");
        const body = await res.json();
        if (!batal && body?.status === "success" && Array.isArray(body.data?.dokumen)) {
          setDocs(body.data.dokumen.map((d: {
            id: string; nama: string; filePath?: string | null;
            kategori?: string | null; createdAt?: string | null;
          }): PublicDocumentItem => {
            const fp = d.filePath || "";
            const ekstensi = fp.split(".").pop()?.toUpperCase() || "PDF";
            return {
              id: d.id,
              nama: d.nama,
              meta: "",
              kategori: (d.kategori || "Panduan") as OfficialDocument["kategori"],
              tahun: d.createdAt ? String(new Date(d.createdAt).getFullYear()) : "",
              format: ekstensi === "DOCX" ? "DOCX" : "PDF",
              file: fp.split("/").pop() || fp,
              filePath: fp,
            };
          }));
        }
      } catch {
        // daftar kosong; jangan jatuh ke data mock
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, []);

  const [selectedCategory, setSelectedCategory] = React.useState<
    DocumentCategory | "all"
  >("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [modalDoc, setModalDoc] = React.useState<PublicDocumentItem | null>(null);

  // Category counts
  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {
      all: docs.length,
      Panduan: 0,
      Templat: 0,
      Pelaporan: 0,
      Formulir: 0,
      Regulasi: 0,
    };
    docs.forEach((doc) => {
      if (counts[doc.kategori] !== undefined) {
        counts[doc.kategori]++;
      }
    });
    return counts;
  }, [docs]);

  // Filtered documents
  const filteredDocuments = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return docs.filter((doc) => {
      const matchCat =
        selectedCategory === "all" || doc.kategori === selectedCategory;
      const matchQuery =
        !q ||
        doc.nama.toLowerCase().includes(q) ||
        doc.meta.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [docs, selectedCategory, searchQuery]);

  const handleDownloadClick = (doc: PublicDocumentItem) => {
    setModalDoc(doc);
  };

  const handleOpenFile = (doc: PublicDocumentItem) => {
    const targetUrl = (doc.filePath || "").trim();
    if (!targetUrl) {
      toast.info("Tautan berkas belum tersedia", {
        description: "Berkas ini belum memiliki URL unduhan aktif dari admin LPPM.",
      });
      return;
    }
    window.open(targetUrl, "_blank", "noopener,noreferrer");
    setModalDoc(null);
  };

  const handleCloseModal = () => {
    setModalDoc(null);
  };

  // Keyboard shortcut ESC for modal
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalDoc) {
        handleCloseModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalDoc]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9]">
      {/* ========================================================
          1. PAGE BANNER & BREADCRUMB
         ======================================================== */}
      <section className="bg-[#043975] text-white py-10 sm:py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          {/* Breadcrumb */}
          <nav
            className="flex items-center gap-2 text-[11px] text-[#C9D3DF] uppercase tracking-[0.5px] mb-4"
            aria-label="Jejak Navigasi"
          >
            <Link
              href="/"
              className="text-[#EAF3FA] hover:text-white transition-colors hover:underline"
            >
              Beranda
            </Link>
            <span className="text-[#8E9BAE]">/</span>
            <span className="text-white">Dokumen &amp; Panduan</span>
          </nav>

          <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight mb-3">
            Pusat Dokumen, Panduan &amp; Format Resmi LPPM
          </h1>
          <p className="text-sm sm:text-base text-[#EAF3FA] max-w-3xl leading-relaxed">
            Katalog berkas resmi pedoman operasional, buku panduan pengusulan
            hibah, templat proposal riset dan pengabdian, format laporan kemajuan,
            serta regulasi LPPM STIKOM PGRI Banyuwangi.
          </p>
        </div>
      </section>

      {/* ========================================================
          2. MAIN CONTENT (CONTROLS & DATA TABLE)
         ======================================================== */}
      <main className="w-full flex-1">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 space-y-6">
          {/* Controls Panel: Category Tabs & Search Input */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Category Tabs */}
            <div
              className="flex items-center gap-2 flex-wrap"
              role="tablist"
              aria-label="Filter Kategori Dokumen"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
                  selectedCategory === "all"
                    ? "bg-[#043975] text-white border-[#043975]"
                    : "bg-[#F4F6F9] text-[#52647A] border-[#C9D3DF] hover:bg-white hover:text-[#043975] hover:border-[#043975]"
                }`}
              >
                Semua Berkas ({categoryCounts.all})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "Panduan"}
                onClick={() => setSelectedCategory("Panduan")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
                  selectedCategory === "Panduan"
                    ? "bg-[#043975] text-white border-[#043975]"
                    : "bg-[#F4F6F9] text-[#52647A] border-[#C9D3DF] hover:bg-white hover:text-[#043975] hover:border-[#043975]"
                }`}
              >
                Panduan ({categoryCounts.Panduan})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "Templat"}
                onClick={() => setSelectedCategory("Templat")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
                  selectedCategory === "Templat"
                    ? "bg-[#043975] text-white border-[#043975]"
                    : "bg-[#F4F6F9] text-[#52647A] border-[#C9D3DF] hover:bg-white hover:text-[#043975] hover:border-[#043975]"
                }`}
              >
                Templat Proposal ({categoryCounts.Templat})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "Pelaporan"}
                onClick={() => setSelectedCategory("Pelaporan")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
                  selectedCategory === "Pelaporan"
                    ? "bg-[#043975] text-white border-[#043975]"
                    : "bg-[#F4F6F9] text-[#52647A] border-[#C9D3DF] hover:bg-white hover:text-[#043975] hover:border-[#043975]"
                }`}
              >
                Pelaporan &amp; Monev ({categoryCounts.Pelaporan})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "Formulir"}
                onClick={() => setSelectedCategory("Formulir")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
                  selectedCategory === "Formulir"
                    ? "bg-[#043975] text-white border-[#043975]"
                    : "bg-[#F4F6F9] text-[#52647A] border-[#C9D3DF] hover:bg-white hover:text-[#043975] hover:border-[#043975]"
                }`}
              >
                Formulir ({categoryCounts.Formulir})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "Regulasi"}
                onClick={() => setSelectedCategory("Regulasi")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer border ${
                  selectedCategory === "Regulasi"
                    ? "bg-[#043975] text-white border-[#043975]"
                    : "bg-[#F4F6F9] text-[#52647A] border-[#C9D3DF] hover:bg-white hover:text-[#043975] hover:border-[#043975]"
                }`}
              >
                Regulasi &amp; Kebijakan ({categoryCounts.Regulasi})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E9BAE] pointer-events-none"
                size={16}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari dokumen atau templat..."
                className="w-full pl-9 pr-4 py-2 text-sm border border-[#C9D3DF] rounded bg-white text-[#172B43] focus:border-[#043975] focus:ring-1 focus:ring-[#043975] outline-none transition-all placeholder:text-[#8E9BAE]"
                aria-label="Cari dokumen atau panduan"
              />
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table
                className="w-full text-left border-collapse text-sm"
                aria-label="Tabel Katalog Dokumen dan Panduan Resmi LPPM"
              >
                <thead>
                  <tr className="bg-[#EAF3FA] text-[#043975] text-xs font-bold uppercase tracking-wider border-b-2 border-[#C9D3DF]">
                    <th scope="col" className="py-3.5 px-5 w-[48%]">
                      Nama Dokumen
                    </th>
                    <th scope="col" className="py-3.5 px-5 w-[16%]">
                      Kategori
                    </th>
                    <th scope="col" className="py-3.5 px-5 w-[10%]">
                      Tahun
                    </th>
                    <th scope="col" className="py-3.5 px-5 w-[12%]">
                      Format
                    </th>
                    <th
                      scope="col"
                      className="py-3.5 px-5 w-[14%] text-right whitespace-nowrap"
                    >
                      Aksi Unduh
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E9F0]">
                  {filteredDocuments.map((doc) => (
                    <tr
                      key={doc.id}
                      className="hover:bg-[#EAF3FA]/40 transition-colors"
                    >
                      <td className="py-4 px-5">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-[#043975] text-sm sm:text-base leading-snug">
                            {doc.nama}
                          </span>
                          <span className="text-xs text-[#52647A] leading-relaxed">
                            {doc.meta}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="text-xs font-medium text-[#52647A]">
                          {doc.kategori}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-[#172B43] text-sm">
                        {doc.tahun}
                      </td>
                      <td className="py-4 px-5 text-sm font-semibold text-[#52647A]">
                        {doc.format}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDownloadClick(doc)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer w-[130px]"
                        >
                          <Download size={13} />
                          <span>Unduh {doc.format}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Loading & Empty State */}
            {loading && (
              <div className="py-12 px-6 text-center text-sm text-[#52647A]">
                Memuat katalog dokumen resmi...
              </div>
            )}
            {!loading && filteredDocuments.length === 0 && (
              <div className="py-12 px-6 text-center text-[#52647A] flex flex-col items-center justify-center gap-2">
                <FileText className="w-10 h-10 text-[#8E9BAE] mb-1" />
                <p className="font-bold text-[#043975] text-base">
                  Berkas tidak ditemukan
                </p>
                <p className="text-xs sm:text-sm text-[#52647A] max-w-md">
                  Tidak ada dokumen yang cocok dengan kata kunci pencarian atau
                  kategori yang dipilih.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors cursor-pointer mt-2"
                >
                  <RotateCcw size={14} />
                  <span>Reset Pencarian</span>
                </button>
              </div>
            )}

            {/* Table Footer Summary */}
            <div className="px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#F4F6F9] border-t border-[#E4E9F0] text-xs text-[#52647A]">
              <span>
                Menampilkan{" "}
                <strong className="text-[#043975]">
                  {filteredDocuments.length}
                </strong>{" "}
                dari {docs.length} berkas dokumen resmi
              </span>
              <span>
                Seluruh berkas terverifikasi resmi oleh LPPM STIKOM PGRI
                Banyuwangi
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* ========================================================
          3. MODAL DIALOG SIMULASI UNDUHAN RESMI
         ======================================================== */}
      {modalDoc && (
        <div
          className="fixed inset-0 z-50 bg-[#043975]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-doc-title"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white border border-[#C9D3DF] rounded-2xl w-full max-w-[520px] p-6 sm:p-7 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#176443]" />
                <h3
                  id="modal-doc-title"
                  className="text-base sm:text-lg font-bold text-[#043975]"
                >
                  Unduh Berkas Resmi
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-[#52647A] hover:text-[#043975] hover:bg-[#F4F6F9] p-1.5 rounded-lg border border-[#C9D3DF] transition-colors cursor-pointer"
                aria-label="Tutup dialog"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-3.5 bg-[#F4F6F9] rounded-lg border border-[#E4E9F0] mb-4 text-xs sm:text-sm">
              <span className="font-semibold text-[#043975] block mb-1">
                {modalDoc.nama}
              </span>
              <span className="text-[#52647A] text-xs">
                Format: <strong>{modalDoc.format}</strong> · Kategori:{" "}
                <strong>{modalDoc.kategori}</strong> · Berkas:{" "}
                <code className="text-[#043975]">{modalDoc.file}</code>
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#52647A] leading-relaxed mb-6">
              Memulai unduhan berkas resmi dari repositori kampus STIKOM PGRI
              Banyuwangi. Dokumen ini dilindungi hak cipta akademik dan
              diperuntukkan bagi civitas akademika STIKOM PGRI Banyuwangi.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E4E9F0]">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleOpenFile(modalDoc)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer"
              >
                <Download size={14} />
                <span>{modalDoc.filePath ? `Buka / Unduh ${modalDoc.format}` : "Tautan Belum Tersedia"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

