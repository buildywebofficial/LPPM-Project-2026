"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  RotateCcw,
  Eye,
  Download,
  ExternalLink,
  X,
  MapPin,
  Users,
  Clock,
  Building2,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";
import {
  type PublicationArticle,
} from "@/lib/data/publication-data";

export default function PublikasiPage() {
  const [activeTab, setActiveTab] = React.useState<"jikom" | "abdikat">("jikom");
  const [artikel, setArtikel] =
    React.useState<PublicationArticle[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [metrik, setMetrik] = React.useState({
    jurnalTerakreditasi: 0,
    artikelNasional: 0,
    prosidingSeminar: 0,
  });

  // Publikasi asli dari backend (/api/publikasi — publik, tanpa login).
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/publikasi");
        const b = await r.json();
        if (batal || b?.status !== "success" || !Array.isArray(b.data?.publikasi)) return;
        const daftar = (b.data.publikasi as Array<Record<string, any>>).map((x) => {
          const jurnal = String(x.namaJurnal || "").toLowerCase();
          return {
            id: x.id,
            journal: (jurnal.includes("abdikat") ? "abdikat" : "jikom") as "jikom" | "abdikat",
            judul: x.judul || "",
            penulis: x.penulis || "—",
            volume: x.volume || "—",
            bulan: undefined,
            tahun: x.tahun ? String(x.tahun) : "—",
            halaman: "—",
            doi: x.doi || "",
            url: x.url || "",
            keywords: x.keywords || "",
            abstract: x.abstract || "",
            views: 0,
            downloads: 0,
          } as PublicationArticle;
        });
        if (b.data.statistik) setMetrik(b.data.statistik);
        if (!batal && daftar.length) setArtikel(daftar);
      } catch {
        // biarkan kosong
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, []);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedArticle, setSelectedArticle] =
    React.useState<PublicationArticle | null>(null);

  // Filter articles based on active journal tab and search query
  const filteredArticles = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return artikel.filter((article) => {
      if (article.journal !== activeTab) return false;
      if (!q) return true;

      const titleMatch = article.judul.toLowerCase().includes(q);
      const authorMatch = article.penulis.toLowerCase().includes(q);
      const keywordsMatch = article.keywords.toLowerCase().includes(q);
      const partnerMatch = article.partnerInfo
        ? article.partnerInfo.mitra.toLowerCase().includes(q) ||
          article.partnerInfo.lokasi.toLowerCase().includes(q)
        : false;

      return titleMatch || authorMatch || keywordsMatch || partnerMatch;
    });
  }, [activeTab, searchQuery, artikel]);

  const handleOpenExternal = (article: PublicationArticle) => {
    const targetUrl = (article.url || "").trim();
    if (!targetUrl) {
      toast.info("Tautan naskah belum tersedia", {
        description: "Publikasi ini belum menyertakan tautan atau URL DOI aktif.",
      });
      return;
    }
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleOpenModal = (article: PublicationArticle) => {
    setSelectedArticle(article);
  };

  const handleCloseModal = () => {
    setSelectedArticle(null);
  };

  // Keyboard shortcut ESC for modal
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedArticle) {
        handleCloseModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedArticle]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9]">
      {/* ========================================================
          1. PAGE BANNER & METRICS
         ======================================================== */}
      <section className="bg-[#043975] text-white pt-10 sm:pt-12 pb-10 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          {/* Breadcrumb */}
          <nav
            className="flex items-center gap-2 text-xs text-[#EAF3FA] mb-4"
            aria-label="Jejak Navigasi"
          >
            <Link
              href="/"
              className="text-[#EAF3FA] hover:text-white hover:underline transition-colors"
            >
              Beranda
            </Link>
            <span className="opacity-60">/</span>
            <span className="text-white font-medium">Jurnal LPPM</span>
          </nav>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-[-0.3px] mb-3">
            Jurnal LPPM STIKOM PGRI Banyuwangi
          </h1>
          <p className="text-sm sm:text-base text-white/95 max-w-[840px] leading-relaxed mb-8">
            Jurnal ilmiah dan pengabdian masyarakat STIKOM Banyuwangi berbasis Open
            Journal Systems (OJS) terakreditasi nasional dan repositori naskah
            publikasi.
          </p>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-white/[0.08] border border-white/[0.16] rounded-lg p-5 flex flex-col">
              <span className="text-2xl sm:text-3xl font-bold text-white mb-1 leading-none">
                {metrik.jurnalTerakreditasi}
              </span>
              <span className="text-xs font-medium text-white/90">
                Jurnal Terakreditasi SINTA
              </span>
            </div>
            <div className="bg-white/[0.08] border border-white/[0.16] rounded-lg p-5 flex flex-col">
              <span className="text-2xl sm:text-3xl font-bold text-white mb-1 leading-none">
                {metrik.artikelNasional}
              </span>
              <span className="text-xs font-medium text-white/90">
                Artikel Terpublikasi Nasional
              </span>
            </div>
            <div className="bg-white/[0.08] border border-white/[0.16] rounded-lg p-5 flex flex-col sm:col-span-2 lg:col-span-1">
              <span className="text-2xl sm:text-3xl font-bold text-white mb-1 leading-none">
                {metrik.prosidingSeminar}
              </span>
              <span className="text-xs font-medium text-white/90">
                Artikel Prosiding Seminar
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. MAIN CONTENT (TABS, SEARCH, LIST)
         ======================================================== */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-12 flex-1">
        <section id="jurnal-lppm" className="mb-14">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.2px]">
              Katalog Naskah Jurnal Ilmiah LPPM
            </h2>
            <p className="text-sm text-[#52647A] max-w-[760px] mt-1.5 leading-relaxed">
              Penerbitan berkala ilmiah penelitian dan pengabdian masyarakat
              STIKOM Banyuwangi. Temukan naskah lengkap, sitasi DOI, dan unduhan
              PDF terbuka.
            </p>
          </div>

          {/* Tab Switcher JIKOM & ABDIKAT */}
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
            role="tablist"
            aria-label="Pilihan Jurnal LPPM"
          >
            {/* Tab JIKOM */}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "jikom"}
              aria-controls="pane-jikom"
              onClick={() => {
                setActiveTab("jikom");
                setSearchQuery("");
              }}
              className={`flex flex-col items-start gap-1 p-5 sm:p-6 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                activeTab === "jikom"
                  ? "border-[#043975] bg-[#EAF3FA] shadow-sm"
                  : "border-[#C9D3DF] bg-white hover:border-[#0384D6] hover:bg-[#F8FAFD]"
              }`}
            >
              <span className="text-base sm:text-lg font-bold text-[#043975]">
                JIKOM
              </span>
              <span className="text-xs text-[#52647A] font-medium">
                Jurnal Ilmu Komputer · Riset Informatika &amp; Rekayasa Sistem (SINTA 4)
              </span>
            </button>

            {/* Tab ABDIKAT */}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "abdikat"}
              aria-controls="pane-abdikat"
              onClick={() => {
                setActiveTab("abdikat");
                setSearchQuery("");
              }}
              className={`flex flex-col items-start gap-1 p-5 sm:p-6 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                activeTab === "abdikat"
                  ? "border-[#043975] bg-[#EAF3FA] shadow-sm"
                  : "border-[#C9D3DF] bg-white hover:border-[#0384D6] hover:bg-[#F8FAFD]"
              }`}
            >
              <span className="text-base sm:text-lg font-bold text-[#043975]">
                ABDIKAT
              </span>
              <span className="text-xs text-[#52647A] font-medium">
                Jurnal Pengabdian Masyarakat · Kemitraan Desa &amp; Transformasi Digital
              </span>
            </button>
          </div>

          {/* Search & Counter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="relative flex-1 max-w-[640px]">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52647A] pointer-events-none"
                size={18}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === "jikom"
                    ? "Cari artikel JIKOM berdasarkan judul, penulis, atau kata kunci..."
                    : "Cari artikel ABDIKAT berdasarkan judul, penulis, mitra, atau kata kunci..."
                }
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 text-sm border border-[#C9D3DF] rounded-lg bg-white text-[#172B43] focus:border-[#0384D6] focus:ring-2 focus:ring-[#0384D6]/15 outline-none transition-all placeholder:text-[#8E9BAE]"
                aria-label="Cari artikel ilmiah"
              />
            </div>
            <div className="text-sm font-semibold text-[#52647A] self-start sm:self-auto">
              Menampilkan{" "}
              <strong className="text-[#043975]">
                {filteredArticles.length}
              </strong>{" "}
              artikel
            </div>
          </div>

          {/* Loading / Empty Search State */}
          {loading && (
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-10 text-center text-sm text-[#52647A] shadow-sm">
              Memuat katalog publikasi ilmiah...
            </div>
          )}
          {!loading && filteredArticles.length === 0 && (
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3 shadow-sm">
              <Search className="w-10 h-10 text-[#8E9BAE]" />
              <div className="text-base sm:text-lg font-bold text-[#043975]">
                Artikel Tidak Ditemukan
              </div>
              <p className="text-sm text-[#52647A] max-w-md leading-relaxed">
                Tidak ada naskah yang cocok dengan kata kunci pencarian. Coba ubah
                kata kunci atau tekan tombol reset di bawah.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors cursor-pointer mt-2"
              >
                <RotateCcw size={14} />
                <span>Reset Pencarian</span>
              </button>
            </div>
          )}

          {/* Article Cards List */}
          {filteredArticles.length > 0 && (
            <div className="flex flex-col gap-5">
              {filteredArticles.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-7 shadow-sm hover:border-[#0384D6] hover:shadow-md transition-all"
                >
                  {/* Header Title & Authors */}
                  <div className="mb-2.5">
                    <h3
                      onClick={() => handleOpenModal(item)}
                      className="text-base sm:text-lg font-bold text-[#043975] hover:text-[#0384D6] leading-snug cursor-pointer transition-colors mb-1.5"
                    >
                      {item.judul}
                    </h3>
                    <div className="text-xs sm:text-sm text-[#52647A] font-medium">
                      {item.penulis}
                    </div>
                  </div>

                  {/* Metadata Strip */}
                  <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 py-2 mb-3 text-xs text-[#52647A] border-y border-[#E4E9F0]">
                    <span>
                      <strong className="text-[#043975]">{item.volume}</strong>
                    </span>
                    <span className="text-[#8E9BAE]">·</span>
                    <span>
                      {item.bulan ? `${item.bulan} ${item.tahun}` : item.tahun}
                    </span>
                    <span className="text-[#8E9BAE]">·</span>
                    <span>{item.halaman}</span>
                    <span className="text-[#8E9BAE]">·</span>
                    <span>
                      DOI:{" "}
                      {item.doi ? (
                        item.url ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#043975] hover:text-[#0384D6] font-semibold underline underline-offset-2"
                          >
                            {item.doi}
                          </a>
                        ) : (
                          <span className="font-semibold text-[#043975]">{item.doi}</span>
                        )
                      ) : (
                        <span>—</span>
                      )}
                    </span>
                  </div>

                  {/* Keywords */}
                  <div className="text-xs text-[#52647A] mb-3 leading-relaxed">
                    <strong className="text-[#043975]">Kata Kunci:</strong>{" "}
                    {item.keywords}
                  </div>

                  {/* Abstract preview */}
                  <p className="text-xs sm:text-sm text-[#172B43] leading-relaxed mb-4 text-justify">
                    {item.abstract}
                  </p>

                  {/* Partner Info Grid for ABDIKAT */}
                  {item.partnerInfo && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#F4F6F9] border border-[#E4E9F0] rounded-lg p-3.5 sm:p-4 mb-4 text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#52647A] block mb-0.5">
                          Lokasi
                        </span>
                        <div className="flex items-center gap-1.5 font-semibold text-[#043975]">
                          <MapPin size={13} className="text-[#0384D6] shrink-0" />
                          <span>{item.partnerInfo.lokasi}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#52647A] block mb-0.5">
                          Peserta
                        </span>
                        <div className="flex items-center gap-1.5 font-semibold text-[#043975]">
                          <Users size={13} className="text-[#0384D6] shrink-0" />
                          <span>{item.partnerInfo.peserta}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#52647A] block mb-0.5">
                          Durasi
                        </span>
                        <div className="flex items-center gap-1.5 font-semibold text-[#043975]">
                          <Clock size={13} className="text-[#0384D6] shrink-0" />
                          <span>{item.partnerInfo.durasi}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#52647A] block mb-0.5">
                          Mitra
                        </span>
                        <div className="flex items-center gap-1.5 font-semibold text-[#043975]">
                          <Building2
                            size={13}
                            className="text-[#0384D6] shrink-0"
                          />
                          <span>{item.partnerInfo.mitra}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card Footer: Stats & Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3.5 border-t border-[#E4E9F0]">
                    <div className="flex items-center gap-4 text-xs text-[#52647A]">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Eye size={15} />
                        {item.views} views
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Download size={15} />
                        {item.downloads} downloads
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => handleOpenModal(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors cursor-pointer"
                      >
                        <span>Baca Selengkapnya</span>
                        <ExternalLink size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenExternal(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer"
                      >
                        <ExternalLink size={13} />
                        <span>{item.url ? "Buka Naskah" : "Tautan Belum Ada"}</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* ========================================================
          3. MODAL SHARP BOX DETAIL NASKAH
         ======================================================== */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 bg-[#043975]/45 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-article-title"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white border border-[#C9D3DF] rounded-2xl w-full max-w-[680px] max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Badge & Close Button */}
            <div className="flex items-start justify-between gap-4 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#043975] bg-[#EAF3FA] px-2.5 py-1 rounded border border-[#C9D3DF]">
                {selectedArticle.journal === "abdikat"
                  ? "ABDIKAT · Jurnal Pengabdian Masyarakat"
                  : "JIKOM · Jurnal Ilmu Komputer"}
              </span>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-[#52647A] hover:text-[#043975] hover:bg-[#F4F6F9] p-1.5 rounded-lg border border-[#C9D3DF] transition-colors cursor-pointer"
                aria-label="Tutup modal"
              >
                <X size={15} />
              </button>
            </div>

            {/* Title & Authors */}
            <h3
              id="modal-article-title"
              className="text-lg sm:text-xl font-bold text-[#043975] leading-snug mb-2"
            >
              {selectedArticle.judul}
            </h3>
            <div className="text-xs sm:text-sm text-[#52647A] font-medium mb-3">
              {selectedArticle.penulis}
            </div>

            {/* Meta bar */}
            <div className="text-xs text-[#043975] p-3 bg-[#F4F6F9] rounded-lg mb-4 leading-relaxed border border-[#E4E9F0]">
              <strong>{selectedArticle.volume}</strong> ·{" "}
              {selectedArticle.bulan
                ? `${selectedArticle.bulan} ${selectedArticle.tahun}`
                : selectedArticle.tahun}{" "}
              · {selectedArticle.halaman} · DOI: {selectedArticle.doi}
            </div>

            {/* Partner Info in modal if available */}
            {selectedArticle.partnerInfo && (
              <div className="grid grid-cols-2 gap-2 bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-3 mb-4 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#52647A] block">
                    Mitra Kemitraan:
                  </span>
                  <span className="font-semibold text-[#043975]">
                    {selectedArticle.partnerInfo.mitra}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#52647A] block">
                    Lokasi Kegiatan:
                  </span>
                  <span className="font-semibold text-[#043975]">
                    {selectedArticle.partnerInfo.lokasi}
                  </span>
                </div>
              </div>
            )}

            {/* Keywords */}
            <div className="text-xs text-[#52647A] mb-3 leading-relaxed">
              <strong className="text-[#043975]">Kata Kunci:</strong>{" "}
              {selectedArticle.keywords}
            </div>

            {/* Abstract */}
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A] mb-1.5">
              Abstrak Naskah:
            </div>
            <p className="text-xs sm:text-sm text-[#172B43] leading-relaxed text-justify mb-6">
              {selectedArticle.abstract}
            </p>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E4E9F0]">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  handleOpenExternal(selectedArticle);
                  handleCloseModal();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer"
              >
                <ExternalLink size={14} />
                <span>{selectedArticle.url ? "Buka Tautan Naskah" : "Tautan Belum Tersedia"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

