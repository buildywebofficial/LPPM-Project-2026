"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  ExternalLink,
  FileText,
  ImageIcon,
} from "lucide-react";
import { toast } from "sonner";

export default function PublicHomePage() {
  const [selectedDoc, setSelectedDoc] = React.useState<string | null>(null);

  const handleDownload = (docName: string) => {
    toast.success(`Mengunduh berkas: ${docName}`);
  };

  const handleViewDetails = (infoTitle: string) => {
    setSelectedDoc(infoTitle);
  };

  // ===== Data beranda SEMUA dari API (tanpa konten hardcode) =====
  const [pengumuman, setPengumuman] = React.useState<any[]>([]);
  const [berita, setBerita] = React.useState<any[]>([]);
  const [publikasi, setPublikasi] = React.useState<any[]>([]);
  const [dokumen, setDokumen] = React.useState<any[]>([]);
  const [statistik, setStatistik] = React.useState<{
    totalUsulan: number;
    tahunAnggaran: number;
    rincian: Array<{ label: string; jumlah: number; persen: number }>;
  }>({ totalUsulan: 0, tahunAnggaran: new Date().getFullYear(), rincian: [] });

  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [rb, rp, rd, rs] = await Promise.all([
          fetch("/api/public/berita?per=6"),
          fetch("/api/publikasi"),
          fetch("/api/public/dokumen"),
          fetch("/api/public/statistik"),
        ]);
        const bb = await rb.json();
        const bp = await rp.json();
        const bd = await rd.json();
        const bs = await rs.json();
        if (batal) return;
        if (bb?.status === "success") {
          const semua = bb.data.berita ?? [];
          setBerita(semua.slice(0, 3));
          setPengumuman(semua.slice(0, 3));
        }
        if (bp?.status === "success") setPublikasi((bp.data.publikasi ?? []).slice(0, 3));
        if (bd?.status === "success") setDokumen((bd.data.dokumen ?? []).slice(0, 6));
        if (bs?.status === "success") setStatistik(bs.data);
      } catch { /* biarkan kosong */ }
    })();
    return () => { batal = true; };
  }, []);

  const fmtTanggal = (iso?: string | null) => {
    if (!iso) return "—";
    const bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
    const d = new Date(iso);
    return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
  };

  return (
    <main className="w-full flex flex-col font-sans">
      {/* ========================================================
          1. HERO SECTION (Identitas Institusional)
         ======================================================== */}
      <section
        id="hero"
        className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-[1fr_500px] gap-10 lg:gap-12 items-center"
      >
        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-[#52647A] tracking-[1.2px] uppercase mb-2 block">
            Lembaga Penelitian dan Pengabdian kepada Masyarakat
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#043975] leading-[1.25] mb-4 tracking-[-0.5px]">
            Pusat Tata Kelola Riset, Pengabdian, dan KKN Mahasiswa
          </h1>
          <p className="text-[14px] sm:text-base text-[#52647A] leading-relaxed mb-7 max-w-[640px]">
            Portal resmi LPPM STIKOM PGRI Banyuwangi untuk informasi hibah
            penelitian, pengabdian kepada masyarakat, publikasi ilmiah, dan
            program KKN mahasiswa.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#program"
              className="inline-flex items-center justify-center text-[13px] font-semibold px-5 py-2.5 rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors shadow-sm"
            >
              Jelajahi Program
            </a>
            <a
              href="#unduhan"
              className="inline-flex items-center justify-center text-[13px] font-semibold px-5 py-2.5 rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors"
            >
              Panduan Hibah 2026
            </a>
          </div>
        </div>

        {/* Right Photo Frame */}
        <div className="relative border border-[#C9D3DF] bg-white p-2 rounded-2xl shadow-sm">
          <div className="relative w-full h-[260px] sm:h-[310px] overflow-hidden rounded-xl border border-[#E4E9F0]">
            <Image
              src="/campus_hero.jpg"
              alt="Gedung Kampus dan Civitas Riset STIKOM PGRI Banyuwangi"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* ========================================================
          2. MENGENAL LPPM
         ======================================================== */}
      <section id="mengenal" className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-12">
        <div className="mb-3">
          <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
            Mengenal LPPM
          </h2>
        </div>
        <p className="text-[14px] sm:text-base text-[#52647A] leading-[1.7] mb-8 max-w-[960px]">
          LPPM STIKOM PGRI Banyuwangi mengoordinasikan kegiatan penelitian dan
          pengabdian kepada masyarakat yang melibatkan dosen dan mahasiswa.
          Kegiatannya mencakup pengembangan ilmu pengetahuan, kerja sama dengan
          mitra, serta penerapan hasil penelitian untuk menjawab kebutuhan
          masyarakat.
        </p>

        {/* 3 Pilar Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 flex flex-col gap-3 shadow-sm">
            <h3 className="text-lg font-bold text-[#043975] leading-snug tracking-[-0.2px]">
              Penelitian
            </h3>
            <p className="text-[13px] text-[#52647A] leading-relaxed">
              Mendukung dosen dalam mengembangkan penelitian dan menghasilkan karya
              yang bermanfaat bagi ilmu pengetahuan maupun kebutuhan masyarakat.
            </p>
          </div>

          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 flex flex-col gap-3 shadow-sm">
            <h3 className="text-lg font-bold text-[#043975] leading-snug tracking-[-0.2px]">
              Pengabdian kepada Masyarakat
            </h3>
            <p className="text-[13px] text-[#52647A] leading-relaxed">
              Mendorong dosen dan mahasiswa berbagi pengetahuan serta bekerja sama
              dengan masyarakat dan mitra untuk menyelesaikan permasalahan nyata.
            </p>
          </div>

          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 flex flex-col gap-3 shadow-sm">
            <h3 className="text-lg font-bold text-[#043975] leading-snug tracking-[-0.2px]">
              Kuliah Kerja Nyata (KKN)
            </h3>
            <p className="text-[13px] text-[#52647A] leading-relaxed">
              Memberi kesempatan kepada mahasiswa untuk menerapkan ilmu yang
              dipelajari melalui kegiatan langsung bersama masyarakat.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. PROGRAM KEGIATAN LPPM (Subtle Background)
         ======================================================== */}
      <section id="program" className="w-full bg-white border-y border-[#E4E9F0] py-12 scroll-mt-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
            <div>
              <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
                Program Kegiatan LPPM
              </h2>
              <p className="text-[13px] text-[#52647A] mt-1">
                Informasi skema pelaksanaan kegiatan penelitian, pengabdian
                masyarakat, dan KKN mahasiswa.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Kartu 1: Penelitian */}
            <article className="bg-[#F4F6F9] border border-[#C9D3DF] rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-[#E4E9F0] pb-3">
                <span className="text-[11px] font-semibold text-[#52647A] uppercase tracking-wider">
                  Skema Penelitian
                </span>
                <span className="text-xs font-semibold text-[#52647A]">
                  T.A 2026
                </span>
              </div>
              <div className="flex flex-col min-h-[96px]">
                <h3 className="text-lg font-bold text-[#043975] mb-1.5 leading-snug">
                  Penelitian
                </h3>
                <p className="text-[13px] text-[#52647A] leading-relaxed">
                  Mendukung dosen dalam mengembangkan penelitian dan menghasilkan
                  karya yang bermanfaat bagi ilmu pengetahuan maupun kebutuhan
                  masyarakat.
                </p>
              </div>
              <div className="bg-white border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2.5 flex-1">
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    1.
                  </span>
                  <span>Penelitian Dasar</span>
                </div>
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    2.
                  </span>
                  <span>Penelitian Terapan</span>
                </div>
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    3.
                  </span>
                  <span>Penelitian Kolaboratif</span>
                </div>
              </div>
              <div className="mt-auto pt-2">
                <Link
                  href="/penelitian"
                  className="inline-flex items-center justify-center text-xs font-semibold px-4 py-2 rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors"
                >
                  Lihat Skema Penelitian
                </Link>
              </div>
            </article>

            {/* Kartu 2: Pengabdian kepada Masyarakat */}
            <article className="bg-[#F4F6F9] border border-[#C9D3DF] rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-[#E4E9F0] pb-3">
                <span className="text-[11px] font-semibold text-[#52647A] uppercase tracking-wider">
                  Skema Pengabdian
                </span>
                <span className="text-xs font-semibold text-[#52647A]">
                  T.A 2026
                </span>
              </div>
              <div className="flex flex-col min-h-[96px]">
                <h3 className="text-lg font-bold text-[#043975] mb-1.5 leading-snug">
                  Pengabdian kepada Masyarakat
                </h3>
                <p className="text-[13px] text-[#52647A] leading-relaxed">
                  Mendorong dosen dan mahasiswa berbagi pengetahuan serta bekerja
                  sama dengan masyarakat dan mitra untuk menyelesaikan permasalahan
                  nyata.
                </p>
              </div>
              <div className="bg-white border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2.5 flex-1">
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    1.
                  </span>
                  <span>Pengabdian Masyarakat Reguler</span>
                </div>
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    2.
                  </span>
                  <span>Pengabdian Berbasis Riset</span>
                </div>
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    3.
                  </span>
                  <span>Pengabdian Kemitraan</span>
                </div>
              </div>
              <div className="mt-auto pt-2">
                <Link
                  href="/pengabdian"
                  className="inline-flex items-center justify-center text-xs font-semibold px-4 py-2 rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors"
                >
                  Lihat Skema Pengabdian
                </Link>
              </div>
            </article>

            {/* Kartu 3: Kuliah Kerja Nyata (KKN) */}
            <article className="bg-[#F4F6F9] border border-[#C9D3DF] rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-[#E4E9F0] pb-3">
                <span className="text-[11px] font-semibold text-[#52647A] uppercase tracking-wider">
                  Skema KKN
                </span>
                <span className="text-xs font-semibold text-[#52647A]">
                  T.A 2026
                </span>
              </div>
              <div className="flex flex-col min-h-[96px]">
                <h3 className="text-lg font-bold text-[#043975] mb-1.5 leading-snug">
                  Kuliah Kerja Nyata (KKN)
                </h3>
                <p className="text-[13px] text-[#52647A] leading-relaxed">
                  Memberi kesempatan kepada mahasiswa untuk menerapkan ilmu yang
                  dipelajari melalui kegiatan langsung bersama masyarakat.
                </p>
              </div>
              <div className="bg-white border border-[#E4E9F0] rounded-lg p-4 flex flex-col gap-2.5 flex-1">
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    1.
                  </span>
                  <span>KKN Reguler</span>
                </div>
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    2.
                  </span>
                  <span>KKN Tematik</span>
                </div>
                <div className="flex items-start gap-2.5 text-[13px] text-[#172B43] leading-relaxed">
                  <span className="text-xs font-bold text-[#043975] min-w-[16px]">
                    3.
                  </span>
                  <span>KKN Kemitraan UMKM</span>
                </div>
              </div>
              <div className="mt-auto pt-2">
                <Link
                  href="/kkn"
                  className="inline-flex items-center justify-center text-xs font-semibold px-4 py-2 rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors"
                >
                  Lihat Skema KKN
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ========================================================
          4. TABEL PENGUMUMAN
         ======================================================== */}
      <section id="pengumuman" className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
              Pengumuman
            </h2>
            <p className="text-[13px] text-[#52647A] mt-1">
              Informasi jadwal seleksi, pengunggahan laporan, dan agenda kegiatan
              resmi LPPM STIKOM PGRI Banyuwangi.
            </p>
          </div>
          <Link
            href="/berita"
            className="inline-flex items-center justify-center text-xs font-semibold px-4 py-2 rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            Semua Pengumuman
          </Link>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#F4F6F9] border-b-2 border-[#C9D3DF]">
                  <th className="py-3 px-4.5 font-bold text-[#172B43] text-xs uppercase tracking-wider w-[50%]">
                    Informasi
                  </th>
                  <th className="py-3 px-4.5 font-bold text-[#172B43] text-xs uppercase tracking-wider w-[15%]">
                    Tanggal
                  </th>
                  <th className="py-3 px-4.5 font-bold text-[#172B43] text-xs uppercase tracking-wider w-[15%]">
                    Kategori
                  </th>
                  <th className="py-3 px-4.5 font-bold text-[#172B43] text-xs uppercase tracking-wider w-[20%] text-right">
                    Tindakan
                  </th>
                </tr>
              </thead>
              <tbody>
                {pengumuman.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[#E4E9F0] hover:bg-[#EAF3FA]/40 transition-colors"
                  >
                    <td className="py-3.5 px-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#172B43]">{p.judul}</span>
                        <span className="text-[11px] text-[#52647A]">
                          {p.penulis?.nama ?? "LPPM STIKOM"}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4.5 text-[#52647A]">
                      {fmtTanggal(p.publishedAt)}
                    </td>
                    <td className="py-3.5 px-4.5">
                      <span className="text-[11px] font-semibold text-[#52647A]">
                        {p.kategori ?? "Informasi"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleViewDetails(p.judul)}
                        className="text-xs font-semibold text-[#043975] hover:bg-[#EAF3FA] px-3 py-1.5 rounded-md transition-colors cursor-pointer"
                      >
                        Baca rincian
                      </button>
                    </td>
                  </tr>
                ))}
                {pengumuman.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#52647A] text-[13px]">
                      Belum ada pengumuman.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="p-3.5 px-4.5 flex justify-between items-center bg-[#F4F6F9] border-t border-[#E4E9F0] text-[11px] text-[#52647A]">
            <span>Menampilkan {pengumuman.length} pengumuman resmi terbaru</span>
            <Link
              href="/berita"
              className="text-xs font-semibold text-[#043975] hover:underline"
            >
              Lihat Arsip Lengkap
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. BERITA KEGIATAN (Subtle Background)
         ======================================================== */}
      <section id="berita" className="w-full bg-white border-y border-[#E4E9F0] py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
                Berita Kegiatan
              </h2>
              <p className="text-[13px] text-[#52647A] mt-1">
                Dokumentasi kegiatan penelitian, pengabdian kepada masyarakat,
                dan program KKN mahasiswa.
              </p>
            </div>
            <Link
              href="/berita"
              className="inline-flex items-center justify-center text-xs font-semibold px-4 py-2 rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Semua Berita
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {berita.map((b) => (
              <article
                key={b.id}
                className="bg-white border border-[#C9D3DF] rounded-2xl overflow-hidden flex flex-col shadow-sm"
              >
                <div className="h-40 bg-[#EAF3FA] border-b border-[#E4E9F0] flex items-center justify-center">
                  <div className="flex flex-col items-center justify-center gap-1.5 text-[#8E9BAE]">
                    <ImageIcon className="w-8 h-8 opacity-80" />
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1 gap-2">
                  <span className="text-[11px] font-bold text-[#52647A] tracking-wider uppercase">
                    {(b.kategori ?? "INFORMASI").toUpperCase()} · {fmtTanggal(b.publishedAt)}
                  </span>
                  <h3 className="text-base font-bold text-[#043975] leading-snug">
                    {b.judul}
                  </h3>
                  <p className="text-[13px] text-[#52647A] leading-relaxed mb-auto">
                    {b.penulis?.nama ?? "Admin LPPM"}
                  </p>
                  <Link
                    href={`/berita/${b.slug || b.id}`}
                    className="text-[13px] font-semibold text-[#043975] hover:underline inline-flex items-center gap-1 mt-3"
                  >
                    Baca selengkapnya
                  </Link>
                </div>
              </article>
            ))}
            {berita.length === 0 && (
              <p className="col-span-full text-center text-[13px] text-[#52647A] py-6">
                Belum ada berita.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================
          6. PUBLIKASI ILMIAH UNGGULAN
         ======================================================== */}
      <section id="publikasi" className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
              Publikasi Ilmiah Unggulan
            </h2>
            <p className="text-[13px] text-[#52647A] mt-1">
              Karya ilmiah hasil penelitian dosen dan mahasiswa STIKOM PGRI
              Banyuwangi yang terbit di jurnal nasional dan prosiding seminar.
            </p>
          </div>
          <Link
            href="/publikasi"
            className="inline-flex items-center justify-center text-xs font-semibold px-4 py-2 rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            Semua Publikasi
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {publikasi.map((p) => (
            <article
              key={p.id}
              className="bg-white border border-[#C9D3DF] rounded-2xl p-5 flex flex-col gap-2 shadow-sm"
            >
              <h3 className="text-base font-bold text-[#043975] leading-snug min-h-[64px]">
                {p.judul}
              </h3>
              <p className="text-xs text-[#52647A]">Penulis: {p.penulis}</p>
              <div className="text-xs text-[#8E9BAE] flex items-center gap-2 mt-1">
                <span className="text-[11px] font-semibold text-[#52647A] bg-[#EAF3FA] px-2 py-0.5 rounded">
                  {(p.kategori ?? "publikasi").toUpperCase()}
                </span>
                <span>
                  · {p.namaJurnal || "—"}
                  {p.volume ? ` · Vol. ${p.volume}` : ""}
                  {p.nomor ? ` No. ${p.nomor}` : ""}
                  {p.tahun ? ` (${p.tahun})` : ""}
                </span>
              </div>
              {p.url ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] font-semibold text-[#043975] inline-flex items-center gap-1.5 mt-auto pt-3 hover:underline"
                >
                  <span>Lihat publikasi</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="text-[13px] text-[#8E9BAE] mt-auto pt-3">
                  Tautan belum tersedia
                </span>
              )}
            </article>
          ))}
          {publikasi.length === 0 && (
            <p className="col-span-full text-center text-[13px] text-[#52647A] py-6">
              Belum ada publikasi.
            </p>
          )}
        </div>
      </section>

      {/* ========================================================
          7. STATISTIK USULAN PROGRAM (Subtle Background)
         ======================================================== */}
      <section id="statistik" className="w-full bg-white border-y border-[#E4E9F0] py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
              Statistik Usulan Program
            </h2>
            <p className="text-[13px] text-[#52647A] mt-1">
              Rekapitulasi data usulan kegiatan penelitian, pengabdian
              masyarakat, dan KKN periode tahun anggaran 2026.
            </p>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border border-[#C9D3DF] rounded-2xl p-5 flex flex-col gap-1 shadow-sm">
              <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
                Total usulan masuk
              </span>
              <span className="text-3xl sm:text-4xl font-bold text-[#043975] leading-tight">
                {statistik.totalUsulan}
              </span>
              <span className="text-xs text-[#8E9BAE]">
                Tahun Anggaran {statistik.tahunAnggaran}
              </span>
            </div>

            {statistik.rincian.slice(0, 3).map((r) => (
              <div
                key={r.label}
                className="bg-white border border-[#C9D3DF] rounded-2xl p-5 flex flex-col gap-1 shadow-sm"
              >
                <span className="text-[11px] font-bold text-[#52647A] uppercase tracking-wider">
                  {r.label}
                </span>
                <span className="text-3xl sm:text-4xl font-bold text-[#043975] leading-tight">
                  {r.jumlah}
                </span>
                <span className="text-xs text-[#8E9BAE]">
                  {r.persen}% dari total usulan
                </span>
              </div>
            ))}
          </div>

          {/* Diagram Sebaran Horizontal Panel */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl p-6 flex flex-col gap-4 shadow-sm">
            <div className="border-b border-[#E4E9F0] pb-2">
              <h3 className="text-base font-bold text-[#043975]">
                Sebaran Usulan Proposal per Skema Kegiatan
              </h3>
              <span className="text-xs text-[#52647A]">
                Skala 0–{statistik.totalUsulan} proposal · Periode Aktif{" "}
                {statistik.tahunAnggaran}
              </span>
            </div>

            <div className="flex flex-col gap-4 pt-1">
              {statistik.rincian.map((r, i) => {
                const warna = ["#043975", "#0384D6", "#2F7C73"][i] ?? "#043975";
                return (
                  <div
                    key={r.label}
                    className="grid grid-cols-[140px_1fr_70px] sm:grid-cols-[180px_1fr_80px] items-center gap-3 sm:gap-4"
                  >
                    <span className="text-[13px] font-semibold text-[#172B43]">
                      {r.label}
                    </span>
                    <div className="bg-[#F4F6F9] border border-[#C9D3DF] rounded h-7 overflow-hidden">
                      <div
                        className="h-full text-white text-xs font-semibold flex items-center pl-3 whitespace-nowrap transition-all duration-500"
                        style={{ width: `${r.persen}%`, backgroundColor: warna }}
                      >
                        {r.jumlah} Usulan ({r.persen}%)
                      </div>
                    </div>
                    <span className="text-[13px] font-bold text-[#043975] text-right">
                      {r.jumlah} Usulan
                    </span>
                  </div>
                );
              })}
              {statistik.rincian.length === 0 && (
                <p className="text-center text-[13px] text-[#52647A] py-4">
                  Memuat statistik…
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Link
              href="/analisis"
              className="inline-flex items-center gap-2 text-[13px] font-semibold px-5 py-2.5 rounded-lg bg-white text-[#043975] border border-[#043975] hover:bg-[#EAF3FA] transition-colors"
            >
              <span>Buka Dashboard Analisis Lengkap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================
          8. DOKUMEN & PANDUAN
         ======================================================== */}
      <section id="unduhan" className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-12 scroll-mt-20">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#043975] tracking-[-0.3px]">
            Dokumen &amp; Panduan
          </h2>
          <p className="text-[13px] text-[#52647A] mt-1">
            Berkas resmi pedoman hibah, templat proposal, dan format pelaporan
            kegiatan LPPM.
          </p>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#F4F6F9] border-b-2 border-[#C9D3DF]">
                  <th className="py-3 px-4.5 font-bold text-[#172B43] text-xs uppercase tracking-wider w-[50%]">
                    Nama Dokumen
                  </th>
                  <th className="py-3 px-4.5 font-bold text-[#172B43] text-xs uppercase tracking-wider w-[20%]">
                    Kategori
                  </th>
                  <th className="py-3 px-4.5 font-bold text-[#172B43] text-xs uppercase tracking-wider w-[15%]">
                    Tahun
                  </th>
                  <th className="py-3 px-4.5 font-bold text-[#172B43] text-xs uppercase tracking-wider w-[15%] text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {dokumen.map((d) => {
                  const tahun = d.createdAt ? new Date(d.createdAt).getFullYear() : "—";
                  const ekstensi = (d.filePath || "").split(".").pop()?.toUpperCase() || "PDF";
                  return (
                    <tr
                      key={d.id}
                      className="border-b border-[#E4E9F0] hover:bg-[#EAF3FA]/40 transition-colors"
                    >
                      <td className="py-3.5 px-4.5">
                        <span className="font-semibold text-[#172B43]">{d.nama}</span>
                      </td>
                      <td className="py-3.5 px-4.5 text-[#52647A]">
                        {d.kategori ?? "—"}
                      </td>
                      <td className="py-3.5 px-4.5 text-[#52647A]">{tahun}</td>
                      <td className="py-3.5 px-4.5 text-right">
                        <a
                          href={d.filePath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh {ekstensi}</span>
                        </a>
                      </td>
                    </tr>
                  );
                })}
                {dokumen.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#52647A] text-[13px]">
                      Belum ada dokumen.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Modal Dialog Rincian Pengumuman (jika tombol diklik) */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 bg-[#043975]/60 flex items-center justify-center p-4 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#C9D3DF] rounded-2xl w-full max-w-lg p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-[#EAF3FA] text-[#043975] rounded-xl shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-lg font-bold text-[#043975] leading-tight">
                  Pratinjau Pengumuman
                </h3>
                <span className="text-xs text-[#52647A] mt-0.5">
                  LPPM STIKOM PGRI Banyuwangi
                </span>
              </div>
            </div>
            <p className="text-[13px] text-[#52647A] leading-relaxed bg-[#F4F6F9] p-4 rounded-xl border border-[#E4E9F0]">
              {selectedDoc}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                className="text-xs font-semibold px-4 py-2 rounded-lg bg-[#043975] text-white hover:bg-[#032B59] transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
