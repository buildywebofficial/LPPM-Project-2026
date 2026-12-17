"use client";

import * as React from "react";
import Link from "next/link";
import { Search, RotateCcw, FileText, ChevronRight, X } from "lucide-react";
import type { NewsArticle } from "@/lib/data/news-data";

interface AnnouncementItem {
  id: string;
  date: string;
  category: string;
  filterCat: "pengumuman" | "panduan" | "agenda";
  docNo: string;
  title: string;
  metaDeadline: string;
  metaSchema: string;
  modalTitle: string;
  modalBadge: string;
  desc: string;
}


// Announcements DIAMUAT dari API (lihat announcements di bawah) — tanpa konten hardcoded.



type FilterType = "all" | "penelitian" | "pengabdian" | "kkn" | "panduan" | "pengumuman";

const FILTER_OPTIONS: { id: FilterType; label: string }[] = [
  { id: "all", label: "Semua Informasi" },
  { id: "penelitian", label: "Penelitian" },
  { id: "pengabdian", label: "Pengabdian" },
  { id: "kkn", label: "KKN" },
  { id: "panduan", label: "Panduan" },
  { id: "pengumuman", label: "Pengumuman" },
];

// ✅ Sumber data: API backend RFC 7807 (/api/public/berita) lewat proxy.
//    Field backend dipetakan ke bentuk NewsArticle yang dipakai view ini.
function petakanBerita(b: {
  id: string; judul: string; kategori?: string | null;
  publishedAt?: string | null; penulis?: { nama?: string | null } | null;
}): NewsArticle {
  const kategori = b.kategori || "Penelitian";
  const kategoriLower = kategori.toLowerCase();
  const filterCat: NewsArticle["filterCat"] = kategoriLower.includes("pengabdian")
    ? "pengabdian"
    : kategoriLower.includes("kkn")
      ? "kkn"
      : "penelitian";
  const tgl = b.publishedAt ? new Date(b.publishedAt) : null;
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return {
    id: b.id,
    slug: b.id, // detail route backend menerima id, jadi slug = id
    kategori,
    filterCat,
    tanggal: tgl ? `${tgl.getDate()} ${bulan[tgl.getMonth()]} ${tgl.getFullYear()}` : "",
    penulis: b.penulis?.nama || "LPPM STIKOM",
    views: 0,
    judul: b.judul,
    ringkasan: "", // daftar API tidak mengirim konten; ringkasan hanya ada di detail
    isi: [],
    page: 1, // seluruh hasil muat di halaman pertama (per=50)
  };
}

export default function BeritaPengumumanPage() {
  const [news, setNews] = React.useState<NewsArticle[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeFilter, setActiveFilter] = React.useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [selectedAnnouncement, setSelectedAnnouncement] =
    React.useState<AnnouncementItem | null>(null);

  // Ambil daftar berita terbit dari backend (RFC 7807).
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const res = await fetch("/api/public/berita?per=50");
        const body = await res.json();
        if (!batal && body?.status === "success" && Array.isArray(body.data?.berita)) {
          setNews(body.data.berita.map(petakanBerita));
        }
      } catch {
        // biarkan daftar kosong; jangan jatuh ke data mock
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, []);

  // Close modal on Escape
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && selectedAnnouncement) {
        setSelectedAnnouncement(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedAnnouncement]);

  const query = searchQuery.toLowerCase().trim();

  // Announcements = turunan berita terbit dari API (tanpa konten hardcoded).
  const announcements: AnnouncementItem[] = news.map((n) => {
    const kl = (n.kategori || "").toLowerCase();
    const filterCat: AnnouncementItem["filterCat"] = kl.includes("panduan")
      ? "panduan"
      : kl.includes("agenda") || kl.includes("workshop")
        ? "agenda"
        : "pengumuman";
    return {
      id: n.id,
      date: n.tanggal || "—",
      category: n.kategori || "Informasi",
      filterCat,
      docNo: "—",
      title: n.judul,
      metaDeadline: "",
      metaSchema: "",
      modalTitle: n.judul,
      modalBadge: (n.kategori || "INFORMASI").toUpperCase(),
      desc: n.ringkasan || "",
    };
  });

  // Filter Announcements Table
  const filteredAnnouncements = announcements.filter((item) => {
    const matchesCat =
      activeFilter === "all" ||
      (activeFilter === "pengumuman" &&
        (item.filterCat === "pengumuman" || item.filterCat === "agenda")) ||
      activeFilter === item.filterCat;

    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.docNo.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query);

    return matchesCat && matchesSearch;
  });

  // Filter News Articles
  const matchingNews = news.filter((item) => {
    const matchesCat =
      activeFilter === "all" || activeFilter === item.filterCat;

    const matchesSearch =
      !query ||
      item.judul.toLowerCase().includes(query) ||
      item.ringkasan.toLowerCase().includes(query) ||
      item.kategori.toLowerCase().includes(query);

    return matchesCat && matchesSearch;
  });

  // Pagination for News
  const PAGE_SIZE = 6;
  const isFiltering = query !== "" || activeFilter !== "all";
  const totalPages = Math.max(1, Math.ceil(matchingNews.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const displayedNews = isFiltering
    ? matchingNews
    : matchingNews.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const totalMatches = filteredAnnouncements.length + matchingNews.length;

  const handleReset = () => {
    setActiveFilter("all");
    setSearchQuery("");
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9]">
      {/* 1. Page Banner & Breadcrumb */}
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
            <span className="text-white">Berita &amp; Pengumuman</span>
          </nav>

          <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight mb-3">
            Pusat Berita, Pengumuman Hibah &amp; Agenda LPPM
          </h1>
          <p className="text-sm sm:text-base text-[#EAF3FA] max-w-3xl leading-relaxed">
            Informasi resmi penerimaan proposal hibah, jadwal seminar ilmiah,
            pengumuman hasil seleksi reviewer, serta dokumentasi kegiatan
            pengabdian masyarakat dosen STIKOM PGRI Banyuwangi.
          </p>
        </div>
      </section>

      {/* 2. Filter Toolbar & Live Search */}
      <div className="bg-white border-b border-[#C9D3DF] shadow-[0_1px_2px_0_rgba(12,12,13,0.05)] sticky top-[76px] z-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-3.5 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Category Filter Pills */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none"
            role="tablist"
            aria-label="Filter Kategori Berita"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(opt.id);
                    setCurrentPage(1);
                  }}
                  className={`text-[12px] font-semibold px-4 py-2 rounded-lg border transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-[#043975] text-white border-[#043975] shadow-xs"
                      : "bg-white text-[#52647A] border-[#C9D3DF] hover:text-[#043975] hover:border-[#043975] hover:bg-[#EAF3FA]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative min-w-full md:min-w-[320px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52647A] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari judul berita atau pengumuman..."
              className="w-full text-[13px] pl-10 pr-4 py-2 bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] placeholder-[#8E9BAE] focus:outline-none focus:border-[#0384D6] focus:ring-2 focus:ring-[#0384D6]/20 transition-all"
              aria-label="Cari Berita dan Pengumuman"
            />
          </div>
        </div>
      </div>

      {/* 3. Main Content Portal */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 w-full flex-1 flex flex-col gap-12 sm:gap-14">
        {/* Loading State */}
        {loading && (
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-10 text-center text-sm text-[#52647A] shadow-sm">
            Memuat berita dan pengumuman resmi...
          </div>
        )}

        {/* Empty State Result */}
        {!loading && totalMatches === 0 && (
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3 shadow-sm">
            <div className="w-14 h-14 rounded-xl bg-[#EAF3FA] text-[#52647A] flex items-center justify-center mb-1">
              <Search className="w-7 h-7 text-[#043975]" />
            </div>
            <h3 className="text-lg font-bold text-[#043975]">
              Informasi Tidak Ditemukan
            </h3>
            <p className="text-sm text-[#52647A] max-w-md leading-relaxed">
              Tidak ada pengumuman, berita, atau agenda yang sesuai dengan kata
              kunci pencarian atau filter kategori yang dipilih.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-2 inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg border border-[#043975] text-[#043975] bg-white hover:bg-[#EAF3FA] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Pencarian &amp; Filter</span>
            </button>
          </div>
        )}

        {/* BAGIAN 1: PENGUMUMAN RESMI & SURAT EDARAN */}
        {filteredAnnouncements.length > 0 && (
          <section id="pengumuman-resmi" className="scroll-mt-36">
            <div className="border-b-2 border-[#C9D3DF] pb-3 mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[#043975]">
                Pengumuman Resmi Hibah &amp; Kebijakan
              </h2>
              <p className="text-xs sm:text-sm text-[#52647A] mt-1.5 max-w-2xl">
                Instruksi operasional, pembukaan skema hibah, dan ketetapan batas
                waktu administratif LPPM.
              </p>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[#EAF3FA] border-b-2 border-[#C9D3DF] text-[#043975] text-[11px] font-bold uppercase tracking-wider">
                      <th scope="col" className="py-3.5 px-5 w-[14%] whitespace-nowrap">
                        Tanggal Terbit
                      </th>
                      <th scope="col" className="py-3.5 px-5 w-[20%] whitespace-nowrap">
                        Kategori &amp; Nomor
                      </th>
                      <th scope="col" className="py-3.5 px-5 w-[50%] min-w-[280px]">
                        Judul Pengumuman &amp; Perihal
                      </th>
                      <th
                        scope="col"
                        className="py-3.5 px-5 w-[16%] text-right whitespace-nowrap"
                      >
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E9F0]">
                    {filteredAnnouncements.map((ann) => (
                      <tr
                        key={ann.id}
                        className="hover:bg-[#F8FAFD] transition-colors"
                      >
                        <td className="py-4 px-5 align-middle text-[#172B43] font-semibold whitespace-nowrap">
                          {ann.date}
                        </td>
                        <td className="py-4 px-5 align-middle">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-bold text-[#043975] uppercase tracking-wider">
                              {ann.category}
                            </span>
                            <span className="text-[11px] text-[#52647A] font-mono">
                              {ann.docNo}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-5 align-middle">
                          <div className="flex flex-col gap-1">
                            <span className="font-semibold text-[#043975] leading-snug">
                              {ann.title}
                            </span>
                            <div className="flex items-center gap-2 text-[11px] text-[#52647A]">
                              <span>{ann.metaDeadline}</span>
                              <span className="text-[#C9D3DF]">·</span>
                              <span>{ann.metaSchema}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-5 align-middle text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedAnnouncement(ann)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg border border-[#043975] text-[#043975] bg-white hover:bg-[#EAF3FA] transition-colors cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Baca Edaran</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* BAGIAN 2: LIPUTAN BERITA KEGIATAN & RISET */}
        {matchingNews.length > 0 && (
          <section id="berita-riset" className="scroll-mt-36">
            <div className="border-b-2 border-[#C9D3DF] pb-3 mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[#043975]">
                Liputan Kegiatan Riset &amp; Pengabdian
              </h2>
              <p className="text-xs sm:text-sm text-[#52647A] mt-1.5 max-w-2xl">
                Kabar terkini aksi nyata dosen dan mahasiswa STIKOM PGRI
                Banyuwangi di tengah masyarakat.
              </p>
            </div>

            {/* News Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedNews.map((news) => (
                <article
                  key={news.id}
                  className="bg-white border border-[#C9D3DF] rounded-xl overflow-hidden flex flex-col hover:border-[#0384D6]/60 hover:shadow-sm transition-all"
                >
                  {/* Thumbnail Placeholder */}
                  <div className="h-44 bg-[#EAF3FA] border-b border-[#E4E9F0] flex flex-col items-center justify-center gap-1.5 text-[#8E9BAE]">
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="opacity-70"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                    <span className="text-[11px] font-medium">
                      Dokumentasi Kegiatan
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex flex-col flex-1 gap-2">
                    <span className="text-[11px] font-bold text-[#52647A] tracking-wider uppercase">
                      {news.kategori} · {news.tanggal}
                    </span>
                    <h3 className="text-base font-bold text-[#043975] leading-snug line-clamp-2">
                      {news.judul}
                    </h3>
                    <p className="text-[13px] text-[#52647A] leading-relaxed line-clamp-3 mb-auto">
                      {news.ringkasan}
                    </p>
                    <Link
                      href={`/berita/${news.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#043975] hover:text-[#0384D6] hover:underline pt-3 mt-1"
                    >
                      <span>Baca selengkapnya</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Controls */}
            {!isFiltering && totalPages > 1 && (
              <nav
                className="flex items-center justify-center gap-2 mt-8"
                aria-label="Navigasi Halaman Arsip Berita"
              >
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-9 h-9 text-xs font-semibold rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                      safePage === pageNum
                        ? "bg-[#043975] text-white border-[#043975]"
                        : "bg-white text-[#172B43] border-[#C9D3DF] hover:bg-[#EAF3FA] hover:border-[#043975]"
                    }`}
                    aria-current={safePage === pageNum ? "page" : undefined}
                  >
                    {pageNum}
                  </button>
                ))}
                {safePage < totalPages && (
                  <button
                    type="button"
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    className="px-3.5 h-9 text-xs font-semibold rounded-lg border border-[#C9D3DF] bg-white text-[#172B43] hover:bg-[#EAF3FA] hover:border-[#043975] flex items-center gap-1.5 transition-all cursor-pointer"
                    aria-label="Halaman Berikutnya"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </nav>
            )}
          </section>
        )}
      </main>

      {/* 4. Modal Pratinjau Surat Edaran / Pengumuman */}
      {selectedAnnouncement && (
        <div
          className="fixed inset-0 z-50 bg-[#043975]/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-ann-title"
          onClick={() => setSelectedAnnouncement(null)}
        >
          <div
            className="bg-white border border-[#C9D3DF] rounded-2xl w-full max-w-xl p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-start mb-3">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-[#DBE9F5] text-[#043975] border border-[#A4C8EB] tracking-wider uppercase">
                {selectedAnnouncement.modalBadge}
              </span>
              <span className="text-xs text-[#52647A] font-medium">
                {selectedAnnouncement.date}
              </span>
            </div>

            {/* Modal Title & Number */}
            <h3
              id="modal-ann-title"
              className="text-lg font-bold text-[#043975] leading-snug mb-1"
            >
              {selectedAnnouncement.modalTitle}
            </h3>
            <div className="text-xs text-[#52647A] font-mono mb-4">
              Nomor Surat: {selectedAnnouncement.docNo}
            </div>

            {/* Modal Body */}
            <p className="text-sm text-[#172B43] leading-relaxed mb-6 bg-[#F8FAFD] p-4 rounded-xl border border-[#E4E9F0]">
              {selectedAnnouncement.desc}
            </p>

            {/* Modal Actions */}
            <div className="flex justify-end gap-2.5">
              <Link
                href={`/berita/${selectedAnnouncement.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors"
              >
                <span>Buka Naskah Lengkap</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg border border-[#043975] text-[#043975] bg-white hover:bg-[#EAF3FA] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Tutup</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

