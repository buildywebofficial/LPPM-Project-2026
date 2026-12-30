import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Mail,
  Clock,
  AlertCircle,
  Eye,
  Calendar,
  User,
} from "lucide-react";
import type { NewsArticle } from "@/lib/data/news-data";

// ✅ Data dari backend RFC 7807. Server component jadi fetch langsung ke
//    backend (bukan lewat proxy browser); slug pada view ini = id berita.
const BACKEND = process.env.BACKEND_URL || "http://localhost:3100";

function petakanDetail(b: {
  id: string; slug?: string | null; judul: string; konten?: string | null; kategori?: string | null;
  publishedAt?: string | null; penulis?: { nama?: string | null } | null;
}): NewsArticle {
  const kategori = b.kategori || "Penelitian";
  const kl = kategori.toLowerCase();
  const filterCat: NewsArticle["filterCat"] = kl.includes("pengabdian") ? "pengabdian" : kl.includes("kkn") ? "kkn" : "penelitian";
  const tgl = b.publishedAt ? new Date(b.publishedAt) : null;
  const bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  const isi = (b.konten || "").split("\n\n").map((p) => p.trim()).filter(Boolean);
  return {
    id: b.id,
    slug: b.slug || b.id,
    kategori,
    filterCat,
    tanggal: tgl ? `${tgl.getDate()} ${bulan[tgl.getMonth()]} ${tgl.getFullYear()}` : "",
    penulis: b.penulis?.nama || "LPPM STIKOM",
    views: 0,
    judul: b.judul,
    ringkasan: isi[0] || "",
    isi,
    page: 1,
  };
}

async function ambilBerita(slugOrId: string): Promise<NewsArticle | null> {
  try {
    const res = await fetch(`${BACKEND}/api/public/berita/${encodeURIComponent(slugOrId)}`, { cache: "no-store" });
    const body = await res.json();
    if (body?.status !== "success" || !body.data?.berita) return null;
    return petakanDetail(body.data.berita);
  } catch {
    return null;
  }
}

async function ambilTerkait(kecualiId: string, kategori: string, ambil = 4): Promise<NewsArticle[]> {
  try {
    const res = await fetch(`${BACKEND}/api/public/berita?per=50`, { cache: "no-store" });
    const body = await res.json();
    if (body?.status !== "success") return [];
    const semua: NewsArticle[] = body.data.berita.map(petakanDetail);
    const sekelas = semua.filter((a) => a.id !== kecualiId && a.kategori === kategori);
    const lain = semua.filter((a) => a.id !== kecualiId && a.kategori !== kategori);
    return [...sekelas, ...lain].slice(0, ambil);
  } catch {
    return [];
  }
}
import { ArticleActions } from "./article-actions";

// Tanpa generateStaticParams: slug = id berita di database, dirender on-demand.

interface DetailBeritaPageProps {
  params: Promise<{ slug: string }>;
}

/* Skeleton Placeholder for Instant Navigation & Partial Prerendering */
function DetailBeritaSkeleton() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9] animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="bg-white border-b border-[#E4E9F0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-3.5">
          <div className="h-4 w-64 bg-[#E4E9F0] rounded" />
        </div>
      </div>

      {/* Main Grid Skeleton */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12 w-full flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Article Main Card Skeleton */}
          <div className="lg:col-span-2 bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-10 space-y-6">
            <div className="h-4 w-48 bg-[#E4E9F0] rounded" />
            <div className="h-8 w-3/4 bg-[#E4E9F0] rounded" />
            <div className="h-16 w-full bg-[#E4E9F0] rounded" />
            <div className="h-64 sm:h-80 w-full bg-[#EAF3FA] rounded-xl" />
            <div className="space-y-3">
              <div className="h-4 w-full bg-[#E4E9F0] rounded" />
              <div className="h-4 w-5/6 bg-[#E4E9F0] rounded" />
              <div className="h-4 w-4/6 bg-[#E4E9F0] rounded" />
            </div>
          </div>

          {/* Sidebar Skeleton */}
          <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 space-y-4">
              <div className="h-4 w-32 bg-[#E4E9F0] rounded" />
              <div className="h-12 w-full bg-[#E4E9F0] rounded" />
              <div className="h-12 w-full bg-[#E4E9F0] rounded" />
            </div>
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 space-y-4">
              <div className="h-4 w-32 bg-[#E4E9F0] rounded" />
              <div className="h-16 w-full bg-[#E4E9F0] rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Async Content Component (Streams URL data inside Suspense) */
async function DetailBeritaContent({ params }: DetailBeritaPageProps) {
  const { slug } = await params;
  const article = await ambilBerita(slug);

  // 404 Not Found Fallback
  if (!article) {
    return (
      <div className="min-h-[60vh] bg-[#F4F6F9] flex items-center justify-center py-16 px-4">
        <div className="max-w-md w-full bg-white border border-[#C9D3DF] rounded-2xl p-8 sm:p-10 text-center shadow-xs">
          <div className="w-14 h-14 rounded-xl bg-[#FDEDEA] text-[#B42318] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-[#043975] mb-2">
            Artikel Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#52647A] leading-relaxed mb-6">
            Mohon maaf, artikel atau pengumuman yang Anda cari tidak ditemukan
            atau telah dinonaktifkan dari sistem.
          </p>
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Berita &amp; Pengumuman</span>
          </Link>
        </div>
      </div>
    );
  }

  const relatedArticles = await ambilTerkait(article.id, article.kategori, 4);

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F9]">
      {/* 1. Breadcrumb Bar */}
      <section
        className="bg-white border-b border-[#E4E9F0]"
        aria-label="Jejak Navigasi"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-3.5">
          <nav className="flex items-center gap-2 text-[11px] text-[#52647A] uppercase tracking-[0.5px] overflow-x-auto scrollbar-none">
            <Link
              href="/"
              className="text-[#52647A] hover:text-[#043975] transition-colors whitespace-nowrap"
            >
              Beranda
            </Link>
            <span className="text-[#C9D3DF]">/</span>
            <Link
              href="/berita"
              className="text-[#52647A] hover:text-[#043975] transition-colors whitespace-nowrap"
            >
              Berita &amp; Pengumuman
            </Link>
            <span className="text-[#C9D3DF]">/</span>
            <span className="text-[#0384D6] font-semibold whitespace-nowrap">
              {article.kategori}
            </span>
            <span className="text-[#C9D3DF]">/</span>
            <span className="text-[#172B43] font-semibold truncate max-w-[200px] sm:max-w-xs md:max-w-md">
              {article.judul}
            </span>
          </nav>
        </div>
      </section>

      {/* 2. Main Page Grid */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12 w-full flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* PRIMARY ARTICLE COLUMN (2 Kolom) */}
          <article className="lg:col-span-2 bg-white border border-[#C9D3DF] rounded-2xl p-6 sm:p-10 shadow-xs">
            {/* Meta Header */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#52647A] pb-4 mb-4 border-b border-[#E4E9F0]">
              <span className="text-[11px] font-bold text-[#043975] bg-[#EAF3FA] px-2.5 py-0.5 rounded tracking-wider uppercase">
                {article.kategori}
              </span>
              <span className="text-[#C9D3DF]">·</span>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#8E9BAE]" />
                <span>{article.tanggal}</span>
              </div>
              <span className="text-[#C9D3DF]">·</span>
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#8E9BAE]" />
                <span>{article.penulis}</span>
              </div>
              <span className="text-[#C9D3DF]">·</span>
              <div className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#8E9BAE]" />
                <span>{article.views}x dibaca</span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#043975] leading-snug tracking-tight mb-4">
              {article.judul}
            </h1>

            {/* Lead Paragraph */}
            <p className="text-base sm:text-lg text-[#52647A] font-medium leading-relaxed pb-6 mb-8 border-b border-[#E4E9F0]">
              {article.ringkasan}
            </p>

            {/* Featured Photo Placeholder */}
            <div className="w-full h-64 sm:h-80 bg-[#EAF3FA] border border-[#E4E9F0] rounded-xl flex flex-col items-center justify-center gap-2 text-[#8E9BAE] mb-8 overflow-hidden">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="opacity-70 text-[#043975]"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span className="text-xs font-semibold text-[#52647A]">
                Dokumentasi Kegiatan Tridharma LPPM
              </span>
            </div>

            {/* Editorial Body Prose */}
            <div className="text-sm sm:text-base text-[#172B43] leading-[1.8] space-y-5">
              {article.isi && article.isi.length > 0 ? (
                article.isi.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))
              ) : (
                <p>{article.ringkasan}</p>
              )}
            </div>

            {/* Official Information Box */}
            <div className="bg-[#F8FAFC] border border-[#E4E9F0] rounded-xl p-5 mt-8 text-xs sm:text-sm text-[#52647A] leading-relaxed">
              <div className="font-bold text-[#043975] mb-1.5 flex items-center gap-1.5">
                <span>Pusat Informasi &amp; Klarifikasi Naskah</span>
              </div>
              <p>
                Naskah ini dirilis secara resmi oleh Lembaga Penelitian dan
                Pengabdian kepada Masyarakat (LPPM) STIKOM PGRI Banyuwangi.
                Segala bentuk sitasi atau publikasi ulang harap mencantumkan
                rujukan portal resmi LPPM STIKOM PGRI Banyuwangi.
              </p>
            </div>

            {/* Article Footer & Actions */}
            <div className="border-t border-[#E4E9F0] mt-10 pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <Link
                href="/berita"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#043975] hover:text-[#0384D6] hover:underline transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Berita &amp; Pengumuman</span>
              </Link>

              {/* Client Interactive Action Buttons (Copy Link, Print, External Scholar) */}
              <ArticleActions linkScholar={article.linkScholar} />
            </div>
          </article>

          {/* SIDEBAR COLUMN (1 Kolom) */}
          <aside className="lg:col-span-1 space-y-6 lg:sticky lg:top-24">
            {/* 1. Related Articles Card */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs">
              <h3 className="text-xs font-bold text-[#043975] tracking-wider uppercase pb-3 mb-4 border-b border-[#E4E9F0]">
                Publikasi Terkait Lainnya
              </h3>
              <div className="space-y-4">
                {relatedArticles.map((item) => (
                  <div
                    key={item.id}
                    className="pb-3 border-b border-[#E4E9F0] last:border-b-0 last:pb-0 flex flex-col gap-1"
                  >
                    <span className="text-[10px] font-bold text-[#52647A] uppercase tracking-wider">
                      {item.kategori} · {item.tanggal}
                    </span>
                    <Link
                      href={`/berita/${item.slug}`}
                      className="text-xs sm:text-sm font-semibold text-[#043975] hover:text-[#0384D6] hover:underline leading-snug line-clamp-2"
                    >
                      {item.judul}
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Secretariat LPPM Card */}
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-[#043975] tracking-wider uppercase pb-3 border-b border-[#E4E9F0]">
                Sekretariat LPPM
              </h3>

              <div className="flex items-start gap-3 text-xs text-[#52647A] leading-relaxed">
                <MapPin className="w-4 h-4 text-[#043975] shrink-0 mt-0.5" />
                <span>
                  Gedung Rektorat Lt. 2, Kampus STIKOM PGRI Banyuwangi, Jl. Jend.
                  A. Yani No. 80, Banyuwangi
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#52647A]">
                <Mail className="w-4 h-4 text-[#043975] shrink-0" />
                <a
                  href="mailto:lppm@stikompgri-bwi.ac.id"
                  className="hover:text-[#043975] hover:underline"
                >
                  lppm@stikompgri-bwi.ac.id
                </a>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#52647A]">
                <Clock className="w-4 h-4 text-[#043975] shrink-0" />
                <span>Senin – Jumat: 08.00 – 16.00 WIB</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

/* Default Export: Wrapped in Suspense for Instant Navigation */
export default function DetailBeritaPage({ params }: DetailBeritaPageProps) {
  return (
    <Suspense fallback={<DetailBeritaSkeleton />}>
      <DetailBeritaContent params={params} />
    </Suspense>
  );
}
