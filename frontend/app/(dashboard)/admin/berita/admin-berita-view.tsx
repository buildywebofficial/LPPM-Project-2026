"use client";

import * as React from "react";
import Link from "next/link";
import {
  Newspaper,
  BookOpen,
  FileText,
  Search,
  Plus,
  Edit2,
  ExternalLink,
  Eye,
  CheckCircle2,
  X,
  FileCheck,
  Star,
  Download,
  Send,
  Trash2,
} from "lucide-react";
import {
  type AdminNewsItem,
  type AdminPublicationItem,
  type AdminDocumentItem,
} from "@/lib/data/admin-berita-data";

function formatTanggal(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID",
      { day: "numeric", month: "short", year: "numeric" });
  } catch { return "—"; }
}

export function AdminBeritaView() {
  const [activeTab, setActiveTab] = React.useState<
    "berita" | "publikasi" | "dokumen"
  >("berita");

  // State Datasets
  const [newsList, setNewsList] =
    React.useState<AdminNewsItem[]>([]);
  const [pubList, setPubList] = React.useState<AdminPublicationItem[]>(
    []
  );
  const [docList, setDocList] = React.useState<AdminDocumentItem[]>(
    []
  );

  // Data asli dari backend (tab Berita + Dokumen; tab Publikasi belum ada endpoint)
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [r1, r2] = await Promise.all([
          fetch("/api/admin/berita"),
          fetch("/api/admin/dokumen-publik"),
        ]);
        const [b1, b2] = await Promise.all([r1.json(), r2.json()]);
        if (batal) return;
        if (b1?.status === "success" && Array.isArray(b1.data?.berita)) {
          setNewsList(b1.data.berita.map((n: { id: string; judul: string; konten?: string; kategori: string; status: string; publishedAt?: string; createdAt?: string; penulis?: { nama?: string } }) => ({
            id: n.id,
            slug: (n as { slug?: string | null }).slug ?? undefined,
            judul: n.judul,
            ringkasan: (n.konten ?? "").slice(0, 140),
            isi: n.konten ?? "",
            kategori: (["Penelitian", "Pengabdian", "KKN", "Panduan", "Pengumuman"].includes(n.kategori) ? n.kategori : "Pengumuman") as AdminNewsItem["kategori"],
            status: n.status === "TERBIT" ? "Tayang" : "Draft",
            penulis: n.penulis?.nama ?? "—",
            tanggal: formatTanggal(n.publishedAt ?? n.createdAt),
            views: 0,
          })));
        }
        if (b2?.status === "success" && Array.isArray(b2.data?.dokumen)) {
          setDocList(b2.data.dokumen.map((d: { id: string; nama: string; filePath: string; kategori: string; createdAt: string }) => ({
            id: d.id,
            nama: d.nama,
            deskripsi: "",
            kategori: (["Panduan", "Templat", "Pelaporan", "Formulir", "Regulasi"].includes(d.kategori) ? d.kategori : "Panduan") as AdminDocumentItem["kategori"],
            tahun: (d.createdAt ?? "").slice(0, 4),
            format: (d.filePath?.split(".").pop() ?? "PDF").toUpperCase() as AdminDocumentItem["format"],
            isHome: false,
            file: d.filePath,
          })));
        }
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);

  // Search & Filter State
  const [searchNews, setSearchNews] = React.useState("");
  const [filterNewsCat, setFilterNewsCat] = React.useState("all");
  const [filterNewsStatus, setFilterNewsStatus] = React.useState("all");

  const [searchPub, setSearchPub] = React.useState("");
  const [filterPubJournal, setFilterPubJournal] = React.useState("all");
  const [filterPubCat, setFilterPubCat] = React.useState("all");
  const [filterPubStatus, setFilterPubStatus] = React.useState("all");

  const [searchDoc, setSearchDoc] = React.useState("");
  const [filterDocCat, setFilterDocCat] = React.useState("all");
  const [filterDocStatus, setFilterDocStatus] = React.useState("all");

  // Modal States
  const [isNewsModalOpen, setIsNewsModalOpen] = React.useState(false);
  const [editingNews, setEditingNews] = React.useState<AdminNewsItem | null>(
    null
  );
  const [newsForm, setNewsForm] = React.useState({
    judul: "",
    kategori: "Penelitian" as AdminNewsItem["kategori"],
    status: "Tayang" as AdminNewsItem["status"],
    ringkasan: "",
    isi: "",
    linkScholar: "",
    linkPdf: "",
  });

  const [isPubModalOpen, setIsPubModalOpen] = React.useState(false);
  const [editingPub, setEditingPub] =
    React.useState<AdminPublicationItem | null>(null);
  const [pubForm, setPubForm] = React.useState({
    judul: "",
    penulis: "",
    jurnal: "jikom" as AdminPublicationItem["jurnal"],
    kategori: "SINTA 4" as AdminPublicationItem["kategori"],
    venue: "",
    tahun: "2025",
    doi: "",
    url: "",
    isFeatured: true,
  });

  const [isDocModalOpen, setIsDocModalOpen] = React.useState(false);
  const [editingDoc, setEditingDoc] =
    React.useState<AdminDocumentItem | null>(null);
  const [docForm, setDocForm] = React.useState({
    nama: "",
    deskripsi: "",
    kategori: "Panduan" as AdminDocumentItem["kategori"],
    format: "PDF" as AdminDocumentItem["format"],
    tahun: "2026",
    isHome: true,
  });

  // Toast
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Tutup modal dengan tombol Escape
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsNewsModalOpen(false);
        setIsPubModalOpen(false);
        setIsDocModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleDeleteNews = async (item: AdminNewsItem) => {
    if (!window.confirm(`Hapus berita "${item.judul}" secara permanen?`)) return;
    try {
      const res = await fetch(`/api/admin/berita/${item.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body?.status !== "success") {
        showToast(`Gagal menghapus berita: ${body?.detail ?? `Status ${res.status}`}`);
        return;
      }
      setNewsList((prev) => prev.filter((n) => n.id !== item.id));
      showToast(`Berita "${item.judul}" berhasil dihapus.`);
    } catch {
      showToast("Gagal terhubung ke server saat menghapus berita.");
    }
  };

  // Metrik Berita
  const totalBerita = newsList.length;
  const totalTayangBerita = newsList.filter((n) => n.status === "Tayang").length;
  const totalDraftBerita = newsList.filter((n) => n.status === "Draft").length;
  const totalViewsBerita = newsList.reduce((acc, n) => acc + n.views, 0);

  // Filtered Berita
  const filteredNews = React.useMemo(() => {
    return newsList.filter((item) => {
      if (filterNewsCat !== "all" && item.kategori !== filterNewsCat) return false;
      if (filterNewsStatus !== "all" && item.status !== filterNewsStatus)
        return false;
      if (searchNews.trim()) {
        const q = searchNews.toLowerCase();
        return (
          item.judul.toLowerCase().includes(q) ||
          item.penulis.toLowerCase().includes(q) ||
          item.ringkasan.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [newsList, filterNewsCat, filterNewsStatus, searchNews]);

  // Filtered Publikasi
  const filteredPubs = React.useMemo(() => {
    return pubList.filter((item) => {
      if (filterPubJournal !== "all" && item.jurnal !== filterPubJournal)
        return false;
      if (
        filterPubCat !== "all" &&
        !item.kategori.toLowerCase().includes(filterPubCat.toLowerCase())
      )
        return false;
      if (filterPubStatus === "featured" && !item.isFeatured) return false;
      if (filterPubStatus === "archived" && item.isFeatured) return false;
      if (searchPub.trim()) {
        const q = searchPub.toLowerCase();
        return (
          item.judul.toLowerCase().includes(q) ||
          item.penulis.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [pubList, filterPubJournal, filterPubCat, filterPubStatus, searchPub]);

  // Filtered Dokumen
  const filteredDocs = React.useMemo(() => {
    return docList.filter((item) => {
      if (filterDocCat !== "all" && item.kategori !== filterDocCat)
        return false;
      if (filterDocStatus === "home" && !item.isHome) return false;
      if (filterDocStatus === "catalog" && item.isHome) return false;
      if (searchDoc.trim()) {
        const q = searchDoc.toLowerCase();
        return (
          item.nama.toLowerCase().includes(q) ||
          item.deskripsi.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [docList, filterDocCat, filterDocStatus, searchDoc]);

  // Handlers: Berita
  const handleUnpublishNews = async (item: AdminNewsItem) => {
    if (!window.confirm(`Tarik berita "${item.judul}" dari portal publik (kembali ke Draft)?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/berita/${item.id}/tarik`, {
        method: "POST",
        credentials: "include",
      });
      const body = await res.json().catch(() => null);
      if (body?.status !== "success") {
        showToast(`Gagal menarik berita: ${body?.detail ?? `Status ${res.status}`}`);
        return;
      }
      setNewsList((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, status: "Draft" } : n))
      );
      showToast(`Berita "${item.judul}" berhasil ditarik ke Draft.`);
    } catch {
      showToast("Gagal terhubung ke server saat menarik berita.");
    }
  };

  const handleDeleteDoc = async (item: AdminDocumentItem) => {
    if (!window.confirm(`Hapus dokumen publik "${item.nama}" dari katalog?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/dokumen-publik/${item.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const body = await res.json().catch(() => null);
      if (body?.status !== "success") {
        showToast(`Gagal menghapus dokumen: ${body?.detail ?? `Status ${res.status}`}`);
        return;
      }
      setDocList((prev) => prev.filter((d) => d.id !== item.id));
      showToast(`Dokumen "${item.nama}" berhasil dihapus.`);
    } catch {
      showToast("Gagal terhubung ke server saat menghapus dokumen.");
    }
  };

  const handleOpenCreateNews = () => {
    setEditingNews(null);
    setNewsForm({
      judul: "",
      kategori: "Penelitian",
      status: "Tayang",
      ringkasan: "",
      isi: "",
      linkScholar: "",
      linkPdf: "",
    });
    setIsNewsModalOpen(true);
  };

  const handleOpenEditNews = (item: AdminNewsItem) => {
    setEditingNews(item);
    setNewsForm({
      judul: item.judul,
      kategori: item.kategori,
      status: item.status,
      ringkasan: item.ringkasan,
      isi: item.isi,
      linkScholar: item.linkScholar || "",
      linkPdf: item.linkPdf || "",
    });
    setIsNewsModalOpen(true);
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsForm.judul.trim()) {
      alert("Judul artikel berita wajib diisi.");
      return;
    }

    const konten = (newsForm.isi || newsForm.ringkasan || newsForm.judul).trim();

    try {
      if (editingNews) {
        const res = await fetch(`/api/admin/berita/${editingNews.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            judul: newsForm.judul.trim(),
            konten,
            kategori: newsForm.kategori,
            status: newsForm.status === "Tayang" ? "TERBIT" : "DRAFT",
          }),
        });
        const body = await res.json();
        if (body?.status !== "success") {
          showToast(`Gagal memperbarui berita: ${body?.detail ?? `Status ${res.status}`}`);
          return;
        }
        setNewsList((prev) =>
          prev.map((n) =>
            n.id === editingNews.id
              ? {
                  ...n,
                  judul: newsForm.judul,
                  kategori: newsForm.kategori,
                  status: newsForm.status,
                  ringkasan: newsForm.ringkasan,
                  isi: konten,
                  linkScholar: newsForm.linkScholar || undefined,
                  linkPdf: newsForm.linkPdf || undefined,
                }
              : n
          )
        );
        showToast("Berita / pengumuman berhasil diperbarui di database.");
      } else {
        const res = await fetch("/api/admin/berita", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            judul: newsForm.judul.trim(),
            konten,
            kategori: newsForm.kategori,
            status: newsForm.status === "Tayang" ? "TERBIT" : "DRAFT",
          }),
        });
        const body = await res.json();
        if (body?.status !== "success") {
          showToast(`Gagal menyimpan berita: ${body?.detail ?? `Status ${res.status}`}`);
          return;
        }
        const saved = body.data?.berita;
        let finalStatus: "Tayang" | "Draft" = "Draft";
        if (saved?.id && newsForm.status === "Tayang") {
          await fetch(`/api/admin/berita/${saved.id}/ajukan`, {
            method: "POST",
            credentials: "include",
          }).catch(() => {});
          const rTerbit = await fetch(`/api/admin/berita/${saved.id}/terbit`, {
            method: "POST",
            credentials: "include",
          }).catch(() => null);
          if (rTerbit?.ok) finalStatus = "Tayang";
        }
        const newItem: AdminNewsItem = {
          id: saved?.id ?? `NEWS-${Date.now()}`,
          judul: saved?.judul ?? newsForm.judul,
          kategori: newsForm.kategori,
          status: finalStatus,
          ringkasan: newsForm.ringkasan,
          isi: konten,
          penulis: saved?.penulis?.nama ?? "Admin LPPM",
          tanggal: "Hari ini",
          views: 0,
          linkScholar: newsForm.linkScholar || undefined,
          linkPdf: newsForm.linkPdf || undefined,
        };
        setNewsList((prev) => [newItem, ...prev]);
        showToast("Berita / pengumuman baru berhasil disimpan ke database.");
      }
      setIsNewsModalOpen(false);
    } catch {
      showToast("Tidak dapat terhubung ke server LPPM.");
    }
  };

  // Handlers: Publikasi
  const handleOpenCreatePub = () => {
    setEditingPub(null);
    setPubForm({
      judul: "",
      penulis: "",
      jurnal: "jikom",
      kategori: "SINTA 4",
      venue: "",
      tahun: "2025",
      doi: "",
      url: "",
      isFeatured: true,
    });
    setIsPubModalOpen(true);
  };

  const handleOpenEditPub = (item: AdminPublicationItem) => {
    setEditingPub(item);
    setPubForm({
      judul: item.judul,
      penulis: item.penulis,
      jurnal: item.jurnal,
      kategori: item.kategori,
      venue: item.venue,
      tahun: item.tahun,
      doi: item.doi || "",
      url: item.url || "",
      isFeatured: item.isFeatured,
    });
    setIsPubModalOpen(true);
  };

  const handleToggleFeaturedPub = (id: string) => {
    setPubList((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const nextVal = !p.isFeatured;
          showToast(
            nextVal
              ? "Artikel ditandai sebagai Unggulan di Beranda."
              : "Artikel dialihkan ke Katalog Saja."
          );
          return { ...p, isFeatured: nextVal };
        }
        return p;
      })
    );
  };

  const handleSavePub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubForm.judul.trim() || !pubForm.penulis.trim()) {
      alert("Judul naskah dan nama penulis wajib diisi.");
      return;
    }

    if (editingPub) {
      setPubList((prev) =>
        prev.map((p) =>
          p.id === editingPub.id
            ? {
                ...p,
                judul: pubForm.judul,
                penulis: pubForm.penulis,
                jurnal: pubForm.jurnal,
                kategori: pubForm.kategori,
                venue: pubForm.venue,
                tahun: pubForm.tahun,
                doi: pubForm.doi || undefined,
                url: pubForm.url || undefined,
                isFeatured: pubForm.isFeatured,
              }
            : p
        )
      );
      showToast("Data publikasi ilmiah berhasil diperbarui.");
    } else {
      const newPub: AdminPublicationItem = {
        id: `PUB-${String(pubList.length + 1).padStart(3, "0")}`,
        judul: pubForm.judul,
        penulis: pubForm.penulis,
        jurnal: pubForm.jurnal,
        kategori: pubForm.kategori,
        venue: pubForm.venue || "Jurnal LPPM STIKOM",
        tahun: pubForm.tahun,
        doi: pubForm.doi || undefined,
        url: pubForm.url || undefined,
        isFeatured: pubForm.isFeatured,
      };
      setPubList((prev) => [newPub, ...prev]);
      showToast("Publikasi ilmiah baru berhasil ditambahkan.");
    }
    setIsPubModalOpen(false);
  };

  // Handlers: Dokumen
  const handleOpenCreateDoc = () => {
    setEditingDoc(null);
    setDocForm({
      nama: "",
      deskripsi: "",
      kategori: "Panduan",
      format: "PDF",
      tahun: "2026",
      isHome: true,
    });
    setIsDocModalOpen(true);
  };

  const handleOpenEditDoc = (item: AdminDocumentItem) => {
    setEditingDoc(item);
    setDocForm({
      nama: item.nama,
      deskripsi: item.deskripsi,
      kategori: item.kategori,
      format: item.format,
      tahun: item.tahun,
      isHome: item.isHome,
    });
    setIsDocModalOpen(true);
  };

  const handleToggleHomeDoc = (id: string) => {
    setDocList((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const nextVal = !d.isHome;
          showToast(
            nextVal
              ? "Dokumen ditampilkan di Beranda Portal."
              : "Dokumen disimpan di Katalog Saja."
          );
          return { ...d, isHome: nextVal };
        }
        return d;
      })
    );
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.nama.trim()) {
      alert("Nama dokumen resmi wajib diisi.");
      return;
    }

    const filePath = `/dokumen/${docForm.nama.trim().replace(/\s+/g, "_")}.${docForm.format.toLowerCase()}`;

    try {
      if (editingDoc) {
        setDocList((prev) =>
          prev.map((d) =>
            d.id === editingDoc.id
              ? {
                  ...d,
                  nama: docForm.nama,
                  deskripsi: docForm.deskripsi,
                  kategori: docForm.kategori,
                  format: docForm.format,
                  tahun: docForm.tahun,
                  isHome: docForm.isHome,
                }
              : d
          )
        );
        showToast("Data dokumen panduan berhasil diperbarui.");
      } else {
        const res = await fetch("/api/admin/dokumen-publik", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            nama: docForm.nama.trim(),
            filePath,
            kategori: docForm.kategori,
          }),
        });
        const body = await res.json();
        if (body?.status !== "success") {
          showToast(`Gagal menambah dokumen: ${body?.detail ?? `Status ${res.status}`}`);
          return;
        }
        const saved = body.data?.dokumen;
        const newDoc: AdminDocumentItem = {
          id: saved?.id ?? `DOC-${Date.now()}`,
          nama: saved?.nama ?? docForm.nama,
          deskripsi: docForm.deskripsi,
          kategori: docForm.kategori,
          format: docForm.format,
          tahun: docForm.tahun,
          isHome: docForm.isHome,
          file: saved?.filePath ?? filePath,
        };
        setDocList((prev) => [newDoc, ...prev]);
        showToast("Dokumen panduan baru berhasil disimpan ke database.");
      }
      setIsDocModalOpen(false);
    } catch {
      showToast("Tidak dapat terhubung ke server LPPM.");
    }
  };

  // Topbar action handler
  const handleTopAction = () => {
    if (activeTab === "berita") handleOpenCreateNews();
    else if (activeTab === "publikasi") handleOpenCreatePub();
    else if (activeTab === "dokumen") handleOpenCreateDoc();
  };

  const topActionLabel =
    activeTab === "berita"
      ? "Tulis Berita Baru"
      : activeTab === "publikasi"
      ? "Tambah Publikasi"
      : "Tambah Dokumen";

  return (
    <div className="flex flex-col gap-6 pb-20 font-montserrat max-w-[1240px] mx-auto w-full">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#52647A] mb-1">
            <Link href="/admin" className="hover:text-[#043975] transition-colors">
              Ruang Admin LPPM
            </Link>
            <span>/</span>
            <span className="text-[#043975]">Pengelolaan Konten Publik</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#043975] leading-snug">
            Kelola Konten Portal Publik
          </h1>
          <p className="text-[13px] text-[#52647A] mt-0.5 max-w-3xl">
            Publikasi pengumuman seleksi hibah, berita kegiatan riset, dan kurasi publikasi ilmiah unggulan yang tayang di portal beranda LPPM.
          </p>
        </div>

        <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end">
          <span className="text-[12px] font-semibold text-[#52647A] bg-white border border-[#C9D3DF] px-3 py-1.5 rounded-lg shadow-2xs">
            T.A. 2025/2026 Genap · Siklus Hibah
          </span>
          <button
            type="button"
            onClick={handleTopAction}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{topActionLabel}</span>
          </button>
        </div>
      </div>

      {/* 3 Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-[#C9D3DF] pb-px overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("berita")}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === "berita"
              ? "border-[#043975] text-[#043975] bg-white"
              : "border-transparent text-[#52647A] hover:text-[#043975]"
          }`}
        >
          <Newspaper className="w-4 h-4" />
          <span>Berita & Pengumuman</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] ${
              activeTab === "berita"
                ? "bg-[#043975] text-white"
                : "bg-slate-200 text-[#52647A]"
            }`}
          >
            {newsList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("publikasi")}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === "publikasi"
              ? "border-[#043975] text-[#043975] bg-white"
              : "border-transparent text-[#52647A] hover:text-[#043975]"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Publikasi Ilmiah Unggulan</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] ${
              activeTab === "publikasi"
                ? "bg-[#043975] text-white"
                : "bg-slate-200 text-[#52647A]"
            }`}
          >
            {pubList.filter((p) => p.isFeatured).length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("dokumen")}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === "dokumen"
              ? "border-[#043975] text-[#043975] bg-white"
              : "border-transparent text-[#52647A] hover:text-[#043975]"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Dokumen & Panduan</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] ${
              activeTab === "dokumen"
                ? "bg-[#043975] text-white"
                : "bg-slate-200 text-[#52647A]"
            }`}
          >
            {docList.length}
          </span>
        </button>
      </div>

      {/* TAB 1: BERITA & PENGUMUMAN */}
      {activeTab === "berita" && (
        <div className="flex flex-col gap-6">
          {/* Metrik Berita */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs">
              <div className="text-[12px] font-bold text-[#52647A]">
                Total Berita & Edaran
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#172B43] my-1.5">
                {totalBerita}
              </div>
              <div className="text-[11px] text-[#64748B]">
                Semua artikel terdaftar
              </div>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs">
              <div className="text-[12px] font-bold text-[#52647A]">
                Tayang di Portal Publik
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#176443] my-1.5">
                {totalTayangBerita}
              </div>
              <div className="text-[11px] text-[#176443] font-medium">
                Dapat diakses dosen & publik
              </div>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs">
              <div className="text-[12px] font-bold text-[#52647A]">
                Draft / Konsep
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#D97706] my-1.5">
                {totalDraftBerita}
              </div>
              <div className="text-[11px] text-[#64748B]">
                Belum dirilis ke portal
              </div>
            </div>

            <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 sm:p-5 shadow-2xs">
              <div className="text-[12px] font-bold text-[#52647A]">
                Total Pembaca (Views)
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#172B43] my-1.5">
                {totalViewsBerita.toLocaleString("id-ID")} Kali
              </div>
              <div className="text-[11px] text-[#64748B]">
                Bulan berjalan
              </div>
            </div>
          </div>

          {/* Panel Card Berita */}
          <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
            {/* Toolbar */}
            <div className="p-4 sm:p-5 border-b border-[#E4E9F0] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#F8FAFC]">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-[#52647A]">
                    Kategori:
                  </label>
                  <select
                    value={filterNewsCat}
                    onChange={(e) => setFilterNewsCat(e.target.value)}
                    className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
                  >
                    <option value="all">Semua Kategori</option>
                    <option value="Penelitian">Penelitian</option>
                    <option value="Pengabdian">Pengabdian</option>
                    <option value="KKN">KKN</option>
                    <option value="Panduan">Panduan</option>
                    <option value="Pengumuman">Pengumuman</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-[#52647A]">
                    Status:
                  </label>
                  <select
                    value={filterNewsStatus}
                    onChange={(e) => setFilterNewsStatus(e.target.value)}
                    className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
                  >
                    <option value="all">Semua Status</option>
                    <option value="Tayang">Tayang (Published)</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={searchNews}
                  onChange={(e) => setSearchNews(e.target.value)}
                  placeholder="Cari judul berita atau penulis..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] placeholder-[#94A3B8] outline-none focus:border-[#0384D6]"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E9F0] bg-[#F8FAFC] text-[#52647A] font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Judul Artikel & Cuplikan Konten</th>
                    <th className="py-3 px-4 w-[140px]">Kategori</th>
                    <th className="py-3 px-4 w-[140px]">Penulis</th>
                    <th className="py-3 px-4 w-[120px]">Tanggal</th>
                    <th className="py-3 px-4 w-[110px]">Status</th>
                    <th className="py-3 px-4 w-[80px]">Dibaca</th>
                    <th className="py-3 px-4 w-[140px] text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E9F0] text-[#172B43]">
                  {filteredNews.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#52647A]">
                        Tidak ada artikel berita yang sesuai dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredNews.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F8FAFD] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#172B43] leading-snug">
                            {item.judul}
                          </div>
                          <div className="text-[11px] text-[#52647A] mt-1 line-clamp-1">
                            {item.ringkasan}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-[#EAF3FA] text-[#043975] border border-[#C9D3DF]">
                            {item.kategori}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#52647A]">{item.penulis}</td>
                        <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                          {item.tanggal}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {item.status === "Tayang" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA]">
                              <CheckCircle2 className="w-3 h-3" />
                              Tayang
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFF5D6] text-[#704B00] border border-[#F5D075]">
                              <FileText className="w-3 h-3" />
                              Draft
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#52647A] font-medium">
                          {item.views}x
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            {item.status === "Tayang" && (
                              <Link
                                href={`/berita/${item.slug || item.id}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#52647A] hover:text-[#043975] bg-white hover:bg-[#EAF3FA] border border-[#C9D3DF] rounded-md transition-colors"
                                title="Lihat di Portal Publik"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Lihat</span>
                              </Link>
                            )}
                            {item.status === "Tayang" && (
                              <button
                                type="button"
                                onClick={() => handleUnpublishNews(item)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#704B00] bg-[#FFF5D6] hover:bg-[#FDE68A] border border-[#F5D075] rounded-md transition-colors cursor-pointer"
                                title="Tarik dari Portal Publik"
                              >
                                <span>Tarik</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenEditNews(item)}
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#043975] bg-white hover:bg-[#EAF3FA] border border-[#C9D3DF] rounded-md transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNews(item)}
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#B42318] bg-white hover:bg-[#FEF2F2] border border-[#F5C2C0] rounded-md transition-colors cursor-pointer"
                              title="Hapus Berita"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PUBLIKASI ILMIAH UNGGULAN */}
      {activeTab === "publikasi" && (
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 sm:p-5 border-b border-[#E4E9F0] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#F8FAFC]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-[#52647A]">
                  Jurnal:
                </label>
                <select
                  value={filterPubJournal}
                  onChange={(e) => setFilterPubJournal(e.target.value)}
                  className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
                >
                  <option value="all">Semua Jurnal</option>
                  <option value="jikom">JIKOM (Ilmu Komputer)</option>
                  <option value="abdikat">ABDIKAT (Pengabdian)</option>
                  <option value="eksternal">Jurnal Lain / Eksternal</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-[#52647A]">
                  Kategori:
                </label>
                <select
                  value={filterPubCat}
                  onChange={(e) => setFilterPubCat(e.target.value)}
                  className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="SINTA">Semua SINTA</option>
                  <option value="SINTA 3">SINTA 3</option>
                  <option value="SINTA 4">SINTA 4</option>
                  <option value="PENGABDIAN">Pengabdian</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-[#52647A]">
                  Status Beranda:
                </label>
                <select
                  value={filterPubStatus}
                  onChange={(e) => setFilterPubStatus(e.target.value)}
                  className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
                >
                  <option value="all">Semua Status</option>
                  <option value="featured">Unggulan di Beranda</option>
                  <option value="archived">Katalog Saja</option>
                </select>
              </div>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchPub}
                onChange={(e) => setSearchPub(e.target.value)}
                placeholder="Cari judul artikel atau dosen..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] placeholder-[#94A3B8] outline-none focus:border-[#0384D6]"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E4E9F0] bg-[#F8FAFC] text-[#52647A] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Judul Artikel & Jurnal Penerbit</th>
                  <th className="py-3 px-4 w-[200px]">Penulis / Tim Dosen</th>
                  <th className="py-3 px-4 w-[140px]">Jurnal / SINTA</th>
                  <th className="py-3 px-4 w-[70px]">Tahun</th>
                  <th className="py-3 px-4 w-[160px]">Status Tampilan</th>
                  <th className="py-3 px-4 w-[180px] text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0] text-[#172B43]">
                {filteredPubs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#52647A]">
                      Tidak ada publikasi yang sesuai dengan kriteria filter.
                    </td>
                  </tr>
                ) : (
                  filteredPubs.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFD] transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#172B43] leading-snug">
                          {item.judul}
                        </div>
                        <div className="text-[11px] text-[#52647A] mt-0.5">
                          {item.venue}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#52647A]">{item.penulis}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-bold bg-[#EAF3FA] text-[#043975] border border-[#C9D3DF]">
                          {item.kategori}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#52647A] font-medium">
                        {item.tahun}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {item.isFeatured ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFF5D6] text-[#704B00] border border-[#F5D075]">
                            <Star className="w-3 h-3 fill-[#FFBF1B] text-[#D97706]" />
                            Unggulan Beranda
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                            Katalog Saja
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => handleToggleFeaturedPub(item.id)}
                            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer border ${
                              item.isFeatured
                                ? "bg-white text-slate-600 border-[#C9D3DF] hover:bg-slate-50"
                                : "bg-[#043975] text-white border-[#043975] hover:bg-[#032B59]"
                            }`}
                          >
                            <Star className="w-3 h-3" />
                            <span>{item.isFeatured ? "Jadikan Katalog" : "Jadikan Unggulan"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditPub(item)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#043975] bg-white hover:bg-[#EAF3FA] border border-[#C9D3DF] rounded-md transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DOKUMEN & PANDUAN */}
      {activeTab === "dokumen" && (
        <div className="bg-white border border-[#C9D3DF] rounded-2xl shadow-xs overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 sm:p-5 border-b border-[#E4E9F0] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#F8FAFC]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-[#52647A]">
                  Kategori:
                </label>
                <select
                  value={filterDocCat}
                  onChange={(e) => setFilterDocCat(e.target.value)}
                  className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="Panduan">Panduan & Pedoman</option>
                  <option value="Templat">Templat Proposal</option>
                  <option value="Pelaporan">Pelaporan & Monev</option>
                  <option value="Formulir">Formulir</option>
                  <option value="Regulasi">Regulasi & Kebijakan</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-[#52647A]">
                  Status Beranda:
                </label>
                <select
                  value={filterDocStatus}
                  onChange={(e) => setFilterDocStatus(e.target.value)}
                  className="text-xs bg-white border border-[#C9D3DF] rounded-lg px-2.5 py-1.5 text-[#172B43] outline-none focus:border-[#0384D6]"
                >
                  <option value="all">Semua Status</option>
                  <option value="home">Tayang di Beranda</option>
                  <option value="catalog">Katalog Saja</option>
                </select>
              </div>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchDoc}
                onChange={(e) => setSearchDoc(e.target.value)}
                placeholder="Cari nama dokumen atau berkas..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#C9D3DF] rounded-lg text-[#172B43] placeholder-[#94A3B8] outline-none focus:border-[#0384D6]"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E4E9F0] bg-[#F8FAFC] text-[#52647A] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Nama Dokumen & Deskripsi Berkas</th>
                  <th className="py-3 px-4 w-[140px]">Kategori</th>
                  <th className="py-3 px-4 w-[70px]">Tahun</th>
                  <th className="py-3 px-4 w-[80px]">Format</th>
                  <th className="py-3 px-4 w-[160px]">Status Tampilan</th>
                  <th className="py-3 px-4 w-[180px] text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0] text-[#172B43]">
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#52647A]">
                      Tidak ada dokumen yang sesuai dengan kriteria filter.
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFD] transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#172B43] leading-snug">
                          {item.nama}
                        </div>
                        <div className="text-[11px] text-[#52647A] mt-0.5 line-clamp-1">
                          {item.deskripsi}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-[#EAF3FA] text-[#043975] border border-[#C9D3DF]">
                          {item.kategori}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#52647A] font-medium">
                        {item.tahun}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            item.format === "PDF"
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {item.format}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {item.isHome ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-[#EAF5EF] text-[#176443] border border-[#9AD4BA]">
                            <CheckCircle2 className="w-3 h-3" />
                            Tayang di Beranda
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                            Katalog Saja
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => handleToggleHomeDoc(item.id)}
                            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer border ${
                              item.isHome
                                ? "bg-white text-slate-600 border-[#C9D3DF] hover:bg-slate-50"
                                : "bg-[#043975] text-white border-[#043975] hover:bg-[#032B59]"
                            }`}
                          >
                            <span>{item.isHome ? "Katalog Saja" : "Ke Beranda"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditDoc(item)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#043975] bg-white hover:bg-[#EAF3FA] border border-[#C9D3DF] rounded-md transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(item)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#B42318] bg-white hover:bg-[#FEF2F2] border border-[#F5C2C0] rounded-md transition-colors cursor-pointer"
                            title="Hapus Dokumen Publik"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: TULIS / EDIT BERITA */}
      {isNewsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-xl w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#043975]">
                  {editingNews ? "Edit Berita / Pengumuman" : "Tulis Berita / Pengumuman Baru"}
                </h3>
                <span className="text-[11px] text-[#52647A]">
                  Publikasi konten resmi di website portal Sistem Informasi LPPM
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsNewsModalOpen(false)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNews} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#172B43]">
                  Judul Artikel Berita / Pengumuman <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newsForm.judul}
                  onChange={(e) => setNewsForm({ ...newsForm, judul: e.target.value })}
                  placeholder="Masukkan judul berita yang informatif dan jelas"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Kategori Publikasi <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newsForm.kategori}
                    onChange={(e) =>
                      setNewsForm({
                        ...newsForm,
                        kategori: e.target.value as AdminNewsItem["kategori"],
                      })
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  >
                    <option value="Penelitian">Penelitian (Riset Ilmiah)</option>
                    <option value="Pengabdian">Pengabdian (Abdimas / PkM)</option>
                    <option value="KKN">Kuliah Kerja Nyata (KKN)</option>
                    <option value="Panduan">Panduan & Edaran</option>
                    <option value="Pengumuman">Pengumuman Resmi</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Status Rilis
                  </label>
                  <select
                    value={newsForm.status}
                    onChange={(e) =>
                      setNewsForm({
                        ...newsForm,
                        status: e.target.value as AdminNewsItem["status"],
                      })
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  >
                    <option value="Tayang">Tayang Sekarang (Published)</option>
                    <option value="Draft">Simpan Sebagai Konsep (Draft)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#172B43]">
                  Ringkasan Cuplikan (Excerpt)
                </label>
                <textarea
                  rows={2}
                  value={newsForm.ringkasan}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, ringkasan: e.target.value })
                  }
                  placeholder="Ringkasan 1-2 kalimat yang tampil pada daftar artikel portal"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#172B43]">
                  Isi Konten Berita Lengkap <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={newsForm.isi}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, isi: e.target.value })
                  }
                  placeholder="Tuliskan isi naskah berita atau pengumuman di sini..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#52647A]">
                    Tautan Google Scholar (Opsional)
                  </label>
                  <input
                    type="url"
                    value={newsForm.linkScholar}
                    onChange={(e) =>
                      setNewsForm({ ...newsForm, linkScholar: e.target.value })
                    }
                    placeholder="https://scholar.google.com/..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#52647A]">
                    Tautan PDF / Google Drive (Opsional)
                  </label>
                  <input
                    type="url"
                    value={newsForm.linkPdf}
                    onChange={(e) =>
                      setNewsForm({ ...newsForm, linkPdf: e.target.value })
                    }
                    placeholder="https://drive.google.com/..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E9F0]">
                <button
                  type="button"
                  onClick={() => setIsNewsModalOpen(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#C9D3DF] text-xs font-bold text-[#52647A] rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Simpan & Rilis Publikasi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: TAMBAH / EDIT PUBLIKASI */}
      {isPubModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-xl w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#043975]">
                  {editingPub ? "Edit Publikasi Ilmiah" : "Tambah Publikasi Ilmiah"}
                </h3>
                <span className="text-[11px] text-[#52647A]">
                  Kelola data publikasi jurnal ilmiah dan kurasi unggulan beranda portal
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPubModalOpen(false)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePub} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#172B43]">
                  Judul Artikel Ilmiah <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={pubForm.judul}
                  onChange={(e) => setPubForm({ ...pubForm, judul: e.target.value })}
                  placeholder="Contoh: Klasifikasi Kualitas Citra Buah Naga Menggunakan SVM"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Nama Penulis / Tim Dosen <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={pubForm.penulis}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, penulis: e.target.value })
                    }
                    placeholder="Contoh: Dr. Hendra, M.Kom., Siti Nurhaliza, M.T."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Pilihan Jurnal Institusi
                  </label>
                  <select
                    value={pubForm.jurnal}
                    onChange={(e) =>
                      setPubForm({
                        ...pubForm,
                        jurnal: e.target.value as AdminPublicationItem["jurnal"],
                      })
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  >
                    <option value="jikom">JIKOM · Jurnal Ilmu Komputer (Riset)</option>
                    <option value="abdikat">ABDIKAT · Jurnal Pengabdian Masyarakat</option>
                    <option value="eksternal">Jurnal Lain / Eksternal</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Kategori / Akreditasi
                  </label>
                  <select
                    value={pubForm.kategori}
                    onChange={(e) =>
                      setPubForm({
                        ...pubForm,
                        kategori: e.target.value as AdminPublicationItem["kategori"],
                      })
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  >
                    <option value="SINTA 4">SINTA 4 (Terakreditasi Nasional)</option>
                    <option value="SINTA 3">SINTA 3</option>
                    <option value="SINTA 2">SINTA 2</option>
                    <option value="SINTA 1">SINTA 1</option>
                    <option value="PENGABDIAN">Pengabdian Masyarakat</option>
                    <option value="PROSIDING">Prosiding Seminar</option>
                    <option value="INTERNASIONAL">Jurnal Internasional Bereputasi</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Edisi / Volume Penerbit
                  </label>
                  <input
                    type="text"
                    value={pubForm.venue}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, venue: e.target.value })
                    }
                    placeholder="Contoh: Vol. 8, No. 2 (Desember 2025)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Tahun Terbit
                  </label>
                  <input
                    type="number"
                    value={pubForm.tahun}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, tahun: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  />
                </div>

                <div className="col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#52647A]">
                    DOI Naskah (Opsional)
                  </label>
                  <input
                    type="text"
                    value={pubForm.doi}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, doi: e.target.value })
                    }
                    placeholder="10.35870/jikom.v8i2.412"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#52647A]">
                  Tautan URL Artikel / Repositori OJS
                </label>
                <input
                  type="url"
                  value={pubForm.url}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, url: e.target.value })
                  }
                  placeholder="https://doi.org/... atau link OJS"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="chkFeatured"
                  checked={pubForm.isFeatured}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, isFeatured: e.target.checked })
                  }
                  className="w-4 h-4 text-[#043975] rounded border-[#C9D3DF] cursor-pointer"
                />
                <label
                  htmlFor="chkFeatured"
                  className="text-xs font-medium text-[#172B43] cursor-pointer"
                >
                  Tampilkan sebagai Publikasi Unggulan di Beranda Portal
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E9F0]">
                <button
                  type="button"
                  onClick={() => setIsPubModalOpen(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#C9D3DF] text-xs font-bold text-[#52647A] rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  Simpan Data Publikasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: TAMBAH / EDIT DOKUMEN */}
      {isDocModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#C9D3DF] max-w-xl w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#043975]">
                  {editingDoc ? "Edit Dokumen Resmi" : "Tambah Dokumen & Panduan Baru"}
                </h3>
                <span className="text-[11px] text-[#52647A]">
                  Publikasi berkas panduan, templat usulan, atau formulir di pusat unduhan portal
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsDocModalOpen(false)}
                className="text-[#52647A] hover:text-[#172B43] p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDoc} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#172B43]">
                  Nama Dokumen / Panduan Resmi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docForm.nama}
                  onChange={(e) => setDocForm({ ...docForm, nama: e.target.value })}
                  placeholder="Contoh: Buku Panduan Penelitian dan Pengabdian LPPM Edisi 2026"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#172B43]">
                  Deskripsi Singkat Dokumen
                </label>
                <textarea
                  rows={2}
                  value={docForm.deskripsi}
                  onChange={(e) =>
                    setDocForm({ ...docForm, deskripsi: e.target.value })
                  }
                  placeholder="Keterangan peruntukan, isi dokumen, atau target civitas akademika"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Kategori Dokumen
                  </label>
                  <select
                    value={docForm.kategori}
                    onChange={(e) =>
                      setDocForm({
                        ...docForm,
                        kategori: e.target.value as AdminDocumentItem["kategori"],
                      })
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  >
                    <option value="Panduan">Panduan & Pedoman</option>
                    <option value="Templat">Templat Proposal</option>
                    <option value="Pelaporan">Pelaporan & Monev</option>
                    <option value="Formulir">Formulir</option>
                    <option value="Regulasi">Regulasi & Kebijakan</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Format Berkas
                  </label>
                  <select
                    value={docForm.format}
                    onChange={(e) =>
                      setDocForm({
                        ...docForm,
                        format: e.target.value as AdminDocumentItem["format"],
                      })
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                    <option value="XLSX">XLSX</option>
                    <option value="ZIP">ZIP</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-[#172B43]">
                    Tahun Terbit
                  </label>
                  <input
                    type="number"
                    value={docForm.tahun}
                    onChange={(e) =>
                      setDocForm({ ...docForm, tahun: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C9D3DF] text-[#172B43] outline-none focus:border-[#0384D6]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="chkDocHome"
                  checked={docForm.isHome}
                  onChange={(e) =>
                    setDocForm({ ...docForm, isHome: e.target.checked })
                  }
                  className="w-4 h-4 text-[#043975] rounded border-[#C9D3DF] cursor-pointer"
                />
                <label
                  htmlFor="chkDocHome"
                  className="text-xs font-medium text-[#172B43] cursor-pointer"
                >
                  Tayangkan di Beranda Portal Publik (Pusat Unduhan Utama)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E9F0]">
                <button
                  type="button"
                  onClick={() => setIsDocModalOpen(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#C9D3DF] text-xs font-bold text-[#52647A] rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  Simpan Dokumen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#172B43] text-white px-4 py-3 rounded-xl shadow-lg border border-white/10 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

