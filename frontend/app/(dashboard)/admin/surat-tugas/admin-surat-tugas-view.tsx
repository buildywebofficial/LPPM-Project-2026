'use client';

import React, { useState, useMemo } from 'react';
import { ModernDatePicker } from "@/components/shared/DatePicker";
import {
  SuratTugasItem,
  STStatus,
} from "@/lib/data/admin-surat-tugas-data";

const PETA_SKEMA: Record<string, { skema: "PDP" | "PKM" | "KKN"; full: string }> = {
  PENELITIAN: { skema: "PDP", full: "Penelitian Dosen Pemula" },
  PENGABDIAN: { skema: "PKM", full: "Pengabdian kepada Masyarakat" },
  KKN: { skema: "KKN", full: "Kuliah Kerja Nyata" },
};

export function AdminSuratTugasView() {
  const [items, setItems] = useState<SuratTugasItem[]>(
    []
  );
  const [prodiList, setProdiList] = useState<Array<{ kode: string; nama: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/admin/prodi", { credentials: "include" });
        const b = await r.json();
        if (!batal && b?.status === "success" && Array.isArray(b.data?.prodi)) {
          setProdiList(b.data.prodi);
        }
      } catch { /* tetap kosong */ }
    })();
    return () => { batal = true; };
  }, []);

  // Data asli: proposal tahap SK/ST + dokumen terbitnya (/api/surat-tugas).
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const r = await fetch("/api/surat-tugas", { credentials: "include" });
        const b = await r.json().catch(() => null);
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !Array.isArray(b.data?.suratTugas)) {
          setErrorMsg(b?.detail ?? `Gagal memuat data surat tugas (HTTP ${r.status}).`);
          return;
        }
        setItems((b.data.suratTugas as Array<Record<string, any>>).map((p) => {
          const sk = PETA_SKEMA[p.jenis] ?? { skema: "PDP" as const, full: p.jenis ?? "—" };
          const terbit = !!p.nomorSt || !!p.nomorSk;
          const ang = p.anggaran ? Number(p.anggaran) : 0;
          return {
            id: p.id,
            judul: p.judul ?? "",
            skema: sk.skema,
            skemaFull: sk.full,
            pagu: ang ? `Rp${ang.toLocaleString("id-ID")}` : "—",
            danaDisetujui: terbit && ang ? `Rp${ang.toLocaleString("id-ID")}` : "—",
            danaNominal: terbit ? ang : 0,
            pengusulNama: p.pengusulNama ?? "—",
            nidn: p.nidn ?? "—",
            prodi: p.prodi ?? "—",
            prodiKode: p.prodiKode ?? "",
            statusST: (terbit ? "Sudah Terbit" : "Belum Terbit") as SuratTugasItem["statusST"],
            subStatus: (p.status ?? "").replaceAll("_", " "),
            nomorST: p.nomorSt ?? undefined,
            tanggalTerbit: p.tanggalTerbit
              ? new Date(p.tanggalTerbit).toLocaleDateString("id-ID",
                  { day: "numeric", month: "long", year: "numeric" })
              : undefined,
            driveUrl: p.fileStPath || p.fileSkPath || undefined,
            sumberDanaDefault:
              p.sumberDana === "INTERNAL" || p.sumberDana === "EKSTERNAL" || p.sumberDana === "MANDIRI"
                ? p.sumberDana
                : undefined,
            sumberDanaTersimpan:
              p.sumberDanaTersimpan === "INTERNAL" || p.sumberDanaTersimpan === "EKSTERNAL" || p.sumberDanaTersimpan === "MANDIRI"
                ? p.sumberDanaTersimpan
                : null,
            jenisPendanaanLabel: p.jenisPendanaanLabel || undefined,
            waktuPelaksanaanDefault: p.waktuPelaksanaanDefault || undefined,
            anggotaDosenDefault: Array.isArray(p.anggotaDosenDefault)
              ? p.anggotaDosenDefault
              : [],
            anggotaMahasiswaDefault: Array.isArray(p.anggotaMahasiswaDefault)
              ? p.anggotaMahasiswaDefault
              : [],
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
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSkema, setFilterSkema] = useState<'all' | 'PDP' | 'PKM' | 'KKN'>('all');
  const [filterProdi, setFilterProdi] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | STStatus>('all');

  // Modal State
  const [selectedItem, setSelectedItem] = useState<SuratTugasItem | null>(null);
  const [nomorStManual, setNomorStManual] = useState('');
  const [tglST, setTglST] = useState('');
  const [tempat, setTempat] = useState('Banyuwangi');
  const [alamatTujuan, setAlamatTujuan] = useState('');
  const [transportasi, setTransportasi] = useState('Umum / pribadi');
  const [keteranganLain, setKeteranganLain] = useState('-');
  const [issuing, setIssuing] = useState(false);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // KPI Calculations
  const metrics = useMemo(() => {
    const total = items.length;
    const siapST = items.filter((i) => i.statusST === 'Belum Terbit').length;
    const terbit = items.filter((i) => i.statusST === 'Sudah Terbit').length;
    const totalDanaNominal = items.reduce((acc, curr) => acc + curr.danaNominal, 0);

    const formattedDana = `Rp ${totalDanaNominal.toLocaleString('id-ID')}`;

    return { total, siapST, terbit, formattedDana };
  }, [items]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filterSkema !== 'all' && item.skema !== filterSkema) return false;
      if (filterProdi !== 'all' && item.prodiKode !== filterProdi) return false;
      if (filterStatus !== 'all' && item.statusST !== filterStatus) return false;

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.judul.toLowerCase().includes(q);
        const matchAuthor = item.pengusulNama.toLowerCase().includes(q);
        const matchId = item.id.toLowerCase().includes(q);
        const matchST = (item.nomorST || '').toLowerCase().includes(q);
        if (!matchTitle && !matchAuthor && !matchId && !matchST) return false;
      }

      return true;
    });
  }, [items, filterSkema, filterProdi, filterStatus, searchQuery]);

  // Handle open issuance modal (data proposal dibaca otomatis, admin hanya isi detail ST)
  const handleOpenIssueModal = (item: SuratTugasItem) => {
    setSelectedItem(item);
    setNomorStManual('');
    setTglST(new Date().toISOString().slice(0, 10));
    setTempat('Banyuwangi');
    setAlamatTujuan('');
    setTransportasi('Umum / pribadi');
    setKeteranganLain('-');
  };

  // Handle confirm issuance
  const handleConfirmIssue = async () => {
    if (!selectedItem || issuing) return;
    setIssuing(true);

    try {
      const tahunTerbit = tglST
        ? Number(tglST.slice(0, 4)) || new Date().getFullYear()
        : new Date().getFullYear();
      // 1. Hanya simpan sumber dana jika belum tersimpan di database (mengikuti data proposal)
      if (!selectedItem.sumberDanaTersimpan) {
        if (!selectedItem.sumberDanaDefault) {
          showToast(
            'Sumber dana pada proposal belum tersedia. Lengkapi sumber dana terlebih dahulu sebelum menerbitkan ST.'
          );
          return;
        }
        const resSd = await fetch(`/api/proposal/${selectedItem.id}/sumber-dana`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ sumberDana: selectedItem.sumberDanaDefault }),
        });
        const bodySd = await resSd.json().catch(() => null);
        if (!resSd.ok || bodySd?.status !== 'success') {
          showToast(`Gagal menyimpan sumber dana: ${bodySd?.detail ?? `Status ${resSd.status}`}`);
          return;
        }
      }

      // 2. Pastikan SK sudah terbit sebelum menerbitkan ST (hanya abaikan jika SK sudah ada)
      const resSk = await fetch(`/api/proposal/${selectedItem.id}/dokumen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ jenis: 'SK', tahun: tahunTerbit, tanggalTerbit: tglST }),
      });
      const bodySk = await resSk.json().catch(() => null);
      if (bodySk?.status !== 'success' && bodySk?.code !== 'SK_SUDAH_TERBIT') {
        showToast(`Penerbitan SK gagal: ${bodySk?.detail ?? `Status ${resSk.status}`}`);
        return;
      }

      // 3. Terbitkan ST beserta metadata resmi (Penelitian PH-I / PKM-I + SPPD)
      const waktuProposal = selectedItem.waktuPelaksanaanDefault?.trim() || '';
      const anggotaMahasiswa = (selectedItem.anggotaMahasiswaDefault ?? []).filter(
        (m) => m && m.nama && m.nim
      );
      const res = await fetch(`/api/proposal/${selectedItem.id}/dokumen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          jenis: 'ST',
          tahun: tahunTerbit,
          tanggalTerbit: tglST,
          ...(nomorStManual.trim() ? { nomorSurat: nomorStManual.trim() } : {}),
          ...(waktuProposal ? { waktuPelaksanaan: waktuProposal } : {}),
          ...(tempat.trim() ? { tempat: tempat.trim() } : {}),
          ...(alamatTujuan.trim() ? { alamatTujuan: alamatTujuan.trim() } : {}),
          ...(transportasi.trim() ? { transportasi: transportasi.trim() } : {}),
          ...(keteranganLain.trim() ? { keteranganLain: keteranganLain.trim() } : {}),
          ...(anggotaMahasiswa.length > 0 ? { anggotaMahasiswa } : {}),
        }),
      });
      const body = await res.json();
      if (body?.status !== 'success') {
        showToast(`Penerbitan gagal: ${body?.detail ?? `Status ${res.status}`}`);
        return;
      }

      const nomorResmi = body?.data?.nomorSt || 'Terbit';
      const unduhUrl = body?.data?.unduh || `/api/proposal/${selectedItem.id}/dokumen/st.pdf`;

      setItems((prev) =>
        prev.map((i) => {
          if (i.id === selectedItem.id) {
            const nominalBaru = Number(String(i.pagu).replace(/[^0-9]/g, "")) || i.danaNominal || 0;
            return {
              ...i,
              statusST: 'Sudah Terbit',
              subStatus: 'Terarsip di Database LPPM',
              nomorST: nomorResmi,
              danaNominal: nominalBaru,
              danaDisetujui: nominalBaru > 0 ? `Rp${nominalBaru.toLocaleString('id-ID')}` : i.pagu,
              tanggalTerbit: new Date(tglST || Date.now()).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
              driveUrl: unduhUrl,
            };
          }
          return i;
        })
      );

      showToast(
        `Surat Tugas ${nomorResmi} berhasil diterbitkan. PDF siap diunduh.`
      );
      setSelectedItem(null);
    } catch {
      showToast('Tidak dapat terhubung ke server LPPM.');
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#043975] text-white px-5 py-3 rounded-lg shadow-xl text-sm font-medium border border-blue-400/30 transition-all">
          <svg
            className="w-5 h-5 text-emerald-400 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172B43] tracking-tight">
            Penerbitan Surat Tugas (ST)
          </h1>
          <p className="text-sm text-[#52647A] mt-1">
            Pencatatan nomor surat resmi serta pengunggahan dan pengarsipan berkas
            Surat Tugas (ST) Ketua LPPM untuk usulan penelitian dan pengabdian yang
            telah disetujui.
          </p>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Total Usulan Disetujui
          </div>
          <div className="text-3xl font-extrabold text-[#043975]">
            {metrics.total}
          </div>
          <div className="text-xs text-[#64748B]">Telah lolos review pleno</div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Menunggu Surat Tugas
          </div>
          <div className="text-3xl font-extrabold text-[#B45309]">
            {metrics.siapST}
          </div>
          <div className="text-xs text-[#64748B]">Belum terbit ST resmi</div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Surat Tugas Terbit
          </div>
          <div className="text-3xl font-extrabold text-[#176443]">
            {metrics.terbit}
          </div>
          <div className="text-xs text-[#176443] font-semibold">
            Berkas ST terarsip di sistem
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Total Dana Disetujui
          </div>
          <div className="text-2xl font-extrabold text-[#176443]">
            {metrics.formattedDana}
          </div>
          <div className="text-xs text-[#64748B]">
            {metrics.total} usulan riset & PKM
          </div>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="bg-[#EAF3FA] border border-[#A4C8EB] rounded-xl p-4 flex items-start gap-3.5 text-xs text-[#172B43] leading-relaxed shadow-xs">
        <svg
          className="w-5 h-5 shrink-0 text-[#026AA7] mt-0.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
        <div>
          <strong className="font-bold text-[#043975]">
            Standar Operasional Penerbitan Surat Tugas:
          </strong>{' '}
          Surat Tugas resmi diterbitkan oleh Ketua LPPM STIKOM PGRI Banyuwangi untuk
          usulan yang telah disetujui pendanaannya. Dokumen scan ST yang bertanda
          tangan basah atau tersertifikasi elektronik diunggah sebagai bukti
          penugasan formal dosen dalam melakukan riset/pengabdian.
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        {/* Search */}
        <div className="flex items-center gap-2.5 bg-[#F4F6F9] border border-[#C9D3DF] rounded-md px-3 py-2 w-full sm:w-80">
          <svg
            className="w-4 h-4 text-[#52647A] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            aria-label="Cari judul, ketua tim, nomor ST, atau kode usulan"
            className="bg-transparent text-xs text-[#172B43] placeholder-[#52647A] outline-none w-full"
            placeholder="Cari judul, ketua tim, nomor ST, atau ID usulan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter Skema Surat Tugas"
            className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
            value={filterSkema}
            onChange={(e) => setFilterSkema(e.target.value as any)}
          >
            <option value="all">Semua Skema</option>
            <option value="PDP">Penelitian Dosen Pemula (PDP)</option>
            <option value="PKM">Pengabdian Kepada Masyarakat (PKM)</option>
            <option value="KKN">Kuliah Kerja Nyata (KKN)</option>
          </select>

          <select
            aria-label="Filter Program Studi Surat Tugas"
            className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
            value={filterProdi}
            onChange={(e) => setFilterProdi(e.target.value as any)}
          >
            <option value="all">Semua Program Studi</option>
            {prodiList.map((p) => (
              <option key={p.kode} value={p.kode}>
                {p.nama}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Status Surat Tugas"
            className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
          >
            <option value="all">Semua Status ST</option>
            <option value="Belum Terbit">Belum Terbit</option>
            <option value="Sudah Terbit">Sudah Terbit</option>
          </select>
        </div>
      </div>

      {/* Table Panel */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b-2 border-[#C9D3DF] text-[#043975] uppercase tracking-wider font-bold">
                <th className="py-3 px-5 w-36">Kode & Pagu</th>
                <th className="py-3 px-5">Usulan & Tim Pengusul</th>
                <th className="py-3 px-5 w-52">Nomor Surat Tugas</th>
                <th className="py-3 px-5 w-44">Status Dokumen</th>
                <th className="py-3 px-5 w-40 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#52647A]">
                    Memuat daftar surat tugas...
                  </td>
                </tr>
              ) : errorMsg ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center">
                    <div className="text-[#B42318] font-semibold mb-2">{errorMsg}</div>
                    <button
                      type="button"
                      onClick={() => setReloadTick((t) => t + 1)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-md hover:bg-[#EAF3FA] cursor-pointer"
                    >
                      Coba Lagi
                    </button>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#52647A]">
                    {items.length === 0 ? (
                      'Belum ada usulan yang lolos dan siap diterbitkan Surat Tugas.'
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <span>Tidak ditemukan usulan dengan kriteria pencarian yang dipilih.</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setFilterSkema('all');
                            setFilterProdi('all');
                            setFilterStatus('all');
                          }}
                          className="px-3 py-1 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] rounded-md hover:bg-[#EAF3FA] cursor-pointer"
                        >
                          Reset Filter
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isIssued = item.statusST === 'Sudah Terbit';

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F8FAFD] transition-colors"
                    >
                      {/* Kode & Pagu */}
                      <td className="py-4 px-5 align-top">
                        <div className="font-bold font-mono text-[#043975] text-xs" title={item.id}>
                          {item.id.slice(0, 8).toUpperCase()}
                        </div>
                        <div className="text-[11px] text-[#52647A] mt-0.5">
                          {item.skema} · {item.pagu}
                        </div>
                      </td>

                      {/* Usulan & Tim Pengusul */}
                      <td className="py-4 px-5 align-top">
                        <div className="font-bold text-[#043975] leading-snug text-xs line-clamp-2">
                          {item.judul}
                        </div>
                        <div className="text-[11px] text-[#52647A] mt-1">
                          Pengusul:{' '}
                          <span className="font-semibold text-[#172B43]">
                            {item.pengusulNama}
                          </span>{' '}
                          · NIDN {item.nidn} · {item.prodi}
                        </div>
                      </td>

                      {/* Nomor Surat Tugas */}
                      <td className="py-4 px-5 align-top">
                        {isIssued ? (
                          <div className="font-mono font-semibold text-xs text-[#043975]">
                            {item.nomorST}
                          </div>
                        ) : (
                          <div className="text-xs text-[#64748B] italic">
                            Belum diterbitkan
                          </div>
                        )}
                      </td>

                      {/* Status Dokumen */}
                      <td className="py-4 px-5 align-top">
                        {isIssued ? (
                          <>
                            <div className="text-[#166534] font-bold text-xs tracking-wider">
                              SUDAH TERBIT
                            </div>
                            <div className="text-[11px] text-[#52647A] mt-0.5">
                              {item.subStatus}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="text-[#854D0E] font-bold text-xs tracking-wider">
                              BELUM TERBIT
                            </div>
                            <div className="text-[11px] text-[#52647A] mt-0.5">
                              {item.subStatus}
                            </div>
                          </>
                        )}
                      </td>

                      {/* Aksi */}
                      <td className="py-4 px-5 align-middle text-right">
                        {isIssued ? (
                          <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                            <a
                              href={item.driveUrl || `/api/proposal/${item.id}/dokumen/st.pdf`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] hover:bg-[#F4F6F9] rounded-md transition-colors shadow-2xs"
                              title={item.skema === 'PKM' ? 'Lihat PDF Surat Tugas PKM + SPPD' : 'Lihat PDF Surat Tugas Penelitian'}
                            >
                              <span>{item.skema === 'PKM' ? 'Lihat ST + SPPD' : 'Lihat PDF'}</span>
                            </a>
                            <a
                              href={`${item.driveUrl || `/api/proposal/${item.id}/dokumen/st.pdf`}?download=1`}
                              download
                              className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 text-xs font-semibold text-white bg-[#043975] hover:bg-[#032B59] rounded-md transition-colors shadow-2xs"
                              title="Unduh file PDF langsung ke perangkat (disarankan untuk HP)"
                            >
                              <svg
                                className="w-3.5 h-3.5 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                              <span>Unduh</span>
                            </a>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenIssueModal(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#043975] hover:bg-[#032B59] rounded-md shadow-xs transition-colors cursor-pointer"
                          >
                            <svg
                              className="w-3.5 h-3.5 shrink-0"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                              <line x1="12" y1="18" x2="12" y2="12" />
                              <line x1="9" y1="15" x2="15" y2="15" />
                            </svg>
                            <span>Terbitkan ST</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL PENERBITAN SURAT TUGAS */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-[#C9D3DF] max-w-xl w-full flex flex-col overflow-hidden max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#C9D3DF] flex items-center justify-between bg-white">
              <div>
                <h3 className="font-bold text-sm text-[#043975]">
                  Penerbitan Surat Tugas (ST) LPPM
                </h3>
                <p className="text-[11px] text-[#52647A] mt-0.5">
                  {selectedItem.skema === 'PKM'
                    ? 'Templat Resmi: Surat Tugas PKM (PKM-I) + Lampiran SPPD & Visum (3 Halaman)'
                    : 'Templat Resmi: Surat Tugas Penelitian (PH-I · Tabel Tim · 1 Halaman)'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal penerbitan surat tugas"
                onClick={() => setSelectedItem(null)}
                className="text-[#64748B] hover:text-[#172B43] p-1 rounded-md cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs">
              {/* Target Summary Card (otomatis dari proposal — read-only) */}
              <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-3.5 space-y-2.5">
                <div className="font-bold text-[#043975] text-xs leading-snug">
                  {selectedItem.judul}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#52647A]">
                  <div>
                    Ketua:{' '}
                    <strong className="text-[#172B43]">
                      {selectedItem.pengusulNama}
                    </strong>
                  </div>
                  <div>
                    Prodi:{' '}
                    <strong className="text-[#172B43]">
                      {selectedItem.prodi}
                    </strong>
                  </div>
                  <div>
                    NIDN:{' '}
                    <strong className="text-[#172B43]">
                      {selectedItem.nidn}
                    </strong>
                  </div>
                  <div>
                    Dana:{' '}
                    <strong className="text-[#176443]">
                      {selectedItem.danaDisetujui !== '—' ? selectedItem.danaDisetujui : selectedItem.pagu}
                    </strong>
                  </div>
                  <div>
                    Pembebanan Anggaran:{' '}
                    <strong className="text-[#172B43]">
                      {selectedItem.jenisPendanaanLabel ||
                        (selectedItem.sumberDanaDefault === 'EKSTERNAL'
                          ? 'Eksternal / Hibah'
                          : selectedItem.sumberDanaDefault === 'MANDIRI'
                            ? 'Mandiri'
                            : 'Internal (STIKOM PGRI Banyuwangi)')}
                    </strong>
                  </div>
                  <div>
                    Waktu Pelaksanaan:{' '}
                    <strong className="text-[#172B43]">
                      {selectedItem.waktuPelaksanaanDefault || '—'}
                    </strong>
                  </div>
                </div>
                <div className="border-t border-[#C9D3DF]/70 pt-2 space-y-1 text-[11px] text-[#52647A]">
                  <div>
                    Anggota Dosen:{' '}
                    <strong className="text-[#172B43]">
                      {selectedItem.anggotaDosenDefault && selectedItem.anggotaDosenDefault.length > 0
                        ? selectedItem.anggotaDosenDefault
                            .map((d) => (d.nidn ? `${d.nama} (${d.nidn})` : d.nama))
                            .join(', ')
                        : 'Tidak ada'}
                    </strong>
                  </div>
                  <div>
                    Anggota Mahasiswa:{' '}
                    <strong className="text-[#172B43]">
                      {selectedItem.anggotaMahasiswaDefault && selectedItem.anggotaMahasiswaDefault.length > 0
                        ? selectedItem.anggotaMahasiswaDefault
                            .map((m) => `${m.nama} (${m.nim}${m.prodi ? ` · ${m.prodi}` : ''})`)
                            .join(', ')
                        : 'Tidak ada'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Input Nomor Surat Tugas Manual (Opsional) */}
              <div>
                <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                  Nomor Surat Tugas (Opsional — kosongkan untuk otomatis)
                </label>
                <input
                  type="text"
                  className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                  placeholder={
                    selectedItem.skema === 'PKM'
                      ? 'Contoh: 001/LPPM-STIKOM BWI/PKM-I/XII/2026'
                      : 'Contoh: 01/LPPM-STIKOM BWI/PH-I/XII/2026'
                  }
                  value={nomorStManual}
                  onChange={(e) => setNomorStManual(e.target.value)}
                />
                <p className="text-[10px] text-[#52647A] mt-1">
                  Jika dikosongkan, sistem akan menomori otomatis sesuai format resmi LPPM.
                </p>
              </div>

              {/* Tanggal Terbit & Tempat Pelaksanaan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Tanggal Terbit ST <span className="text-red-500">*</span>
                  </label>
                  <ModernDatePicker
                    value={tglST}
                    onChange={setTglST}
                    placeholder="Pilih tanggal terbit ST..."
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Tempat Pelaksanaan
                  </label>
                  <input
                    type="text"
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    placeholder="Contoh: Banyuwangi / Nama Mitra"
                    value={tempat}
                    onChange={(e) => setTempat(e.target.value)}
                  />
                </div>
              </div>

              {/* Field khusus SPPD (hanya untuk PKM) */}
              {selectedItem.skema === 'PKM' && (
                <div className="border-t border-[#C9D3DF] pt-3 space-y-3">
                  <div className="text-[11px] font-bold text-[#043975] uppercase tracking-wide">
                    Data Lampiran SPPD (Halaman 2 & 3)
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Alamat Lengkap Tempat Tujuan SPPD
                    </label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                      placeholder="Contoh: Jl. Stasiun Argopuro Blok C50, Kec. Kalipuro, Kab. Banyuwangi"
                      value={alamatTujuan}
                      onChange={(e) => setAlamatTujuan(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                        Transportasi
                      </label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                        value={transportasi}
                        onChange={(e) => setTransportasi(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                        Keterangan Lainnya
                      </label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                        value={keteranganLain}
                        onChange={(e) => setKeteranganLain(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#C9D3DF] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 text-xs font-semibold text-[#52647A] hover:bg-slate-200/60 rounded-md transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={issuing}
                onClick={handleConfirmIssue}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#043975] hover:bg-[#032B59] disabled:opacity-50 rounded-md shadow-xs transition-colors cursor-pointer"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{issuing ? 'Menerbitkan...' : 'Terbitkan ST & Generate PDF'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
