'use client';

import React, { useState, useMemo } from 'react';
import {
  INITIAL_SURAT_TUGAS_ITEMS,
  SuratTugasItem,
  STStatus,
} from '@/lib/data/admin-surat-tugas-data';

const PETA_SKEMA: Record<string, { skema: "PDP" | "PKM"; full: string }> = {
  PENELITIAN: { skema: "PDP", full: "Penelitian Dosen Pemula" },
  PENGABDIAN: { skema: "PKM", full: "Pengabdian kepada Masyarakat" },
  KKN: { skema: "PDP", full: "Kuliah Kerja Nyata" },
};

type SuratTugasViewItem = SuratTugasItem & { paguNominal: number };

export function AdminSuratTugasView() {
  const [items, setItems] = useState<SuratTugasViewItem[]>(
    []
  );

  // Data asli: proposal tahap SK/ST + dokumen terbitnya (/api/surat-tugas).
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/surat-tugas");
        const b = await r.json();
        if (batal || b?.status !== "success" || !Array.isArray(b.data?.suratTugas)) return;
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
            paguNominal: ang,
            danaDisetujui: terbit && ang ? `Rp${ang.toLocaleString("id-ID")}` : "—",
            danaNominal: terbit ? ang : 0,
            pengusulNama: p.pengusulNama ?? "—",
            nidn: p.nidn ?? "—",
            prodi: p.prodi ?? "—",
            statusST: (terbit ? "Sudah Terbit" : "Belum Terbit") as SuratTugasItem["statusST"],
            subStatus: (p.status ?? "").replaceAll("_", " "),
            hasSk: !!p.nomorSk,
            nomorST: p.nomorSt || p.nomorSk || undefined,
            tanggalTerbit: p.tanggalTerbit
              ? new Date(p.tanggalTerbit).toLocaleDateString("id-ID",
                  { day: "numeric", month: "long", year: "numeric" })
              : undefined,
            driveUrl:
              p.fileStPath ||
              p.fileSkPath ||
              (p.nomorSt
                ? `/api/proposal/${p.id}/dokumen/st.pdf`
                : p.nomorSk
                ? `/api/proposal/${p.id}/dokumen/sk.pdf`
                : undefined),
          };
        }));
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSkema, setFilterSkema] = useState<'all' | 'PDP' | 'PKM'>('all');
  const [filterProdi, setFilterProdi] = useState<
    'all' | 'Teknik Informatika' | 'Sistem Informasi'
  >('all');
  const [filterStatus, setFilterStatus] = useState<'all' | STStatus>('all');

  // Modal State
  const [selectedItem, setSelectedItem] = useState<SuratTugasViewItem | null>(null);
  const [sumberDana, setSumberDana] = useState<'INTERNAL' | 'EKSTERNAL' | 'MANDIRI'>('INTERNAL');
  const [jenisDok, setJenisDok] = useState<'ST' | 'SK'>('ST');
  const [tahunDok, setTahunDok] = useState<number>(new Date().getFullYear());
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      if (filterProdi !== 'all' && item.prodi !== filterProdi) return false;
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

  // Handle open issuance modal
  const handleOpenIssueModal = (item: SuratTugasViewItem) => {
    setSelectedItem(item);
    setSumberDana('INTERNAL');
    setJenisDok('ST');
    setTahunDok(new Date().getFullYear());
  };

  // Handle confirm issuance (PUT sumber-dana -> POST dokumen)
  const handleConfirmIssue = async () => {
    if (!selectedItem || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const rDana = await fetch(`/api/proposal/${selectedItem.id}/sumber-dana`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ sumberDana }),
      });
      const bDana = await rDana.json();
      if (bDana?.status !== 'success') {
        showToast(bDana?.detail ?? `Gagal menyimpan sumber dana (status ${rDana.status}).`);
        return;
      }

      // shortcut: backend dokumen/route.js:43 melempar HTTP 500 jika ST diterbitkan sebelum SK; terbitkan SK dulu bila belum ada.
      let skBaru: string | undefined;
      if (jenisDok === 'ST' && !selectedItem.hasSk) {
        const rSk = await fetch(`/api/proposal/${selectedItem.id}/dokumen`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ jenis: 'SK', tahun: tahunDok }),
        });
        const bSk = await rSk.json();
        if (bSk?.status !== 'success') {
          showToast(bSk?.detail ?? `Gagal menerbitkan SK prasyarat (status ${rSk.status}).`);
          return;
        }
        skBaru = bSk?.data?.nomorSk;
      }

      const rDok = await fetch(`/api/proposal/${selectedItem.id}/dokumen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ jenis: jenisDok, tahun: tahunDok }),
      });
      const bDok = await rDok.json();
      if (bDok?.status !== 'success') {
        showToast(bDok?.detail ?? `Gagal menerbitkan ${jenisDok} (status ${rDok.status}).`);
        return;
      }

      const nomorBaru =
        bDok?.data?.nomorSt || bDok?.data?.nomorSk || `${jenisDok}/LPPM/${tahunDok}`;
      const unduhUrl =
        bDok?.data?.unduh ||
        `/api/proposal/${selectedItem.id}/dokumen/${jenisDok.toLowerCase()}.pdf`;

      setItems((prev) =>
        prev.map((i) => {
          if (i.id === selectedItem.id) {
            return {
              ...i,
              statusST: 'Sudah Terbit',
              subStatus: `Sumber: ${sumberDana}`,
              hasSk: i.hasSk || jenisDok === 'SK' || !!skBaru,
              danaDisetujui: i.pagu,
              danaNominal: i.paguNominal,
              nomorST: nomorBaru,
              tanggalTerbit: new Date().toLocaleDateString('id-ID', {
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
        skBaru
          ? `SK (${skBaru}) & ST ${nomorBaru} untuk ${selectedItem.id} berhasil diterbitkan.`
          : `${jenisDok} ${nomorBaru} untuk ${selectedItem.id} berhasil diterbitkan.`
      );
      setSelectedItem(null);
    } catch (e) {
      showToast(`Gagal menghubungi server: ${String(e).slice(0, 100)}`);
    } finally {
      setIsSubmitting(false);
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
          className="w-5 h-5 shrink-0 text-[#0384D6] mt-0.5"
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
            className="bg-transparent text-xs text-[#172B43] placeholder-[#52647A] outline-none w-full"
            placeholder="Cari judul, ketua tim, nomor ST, atau ID usulan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
            value={filterSkema}
            onChange={(e) => setFilterSkema(e.target.value as any)}
          >
            <option value="all">Semua Skema</option>
            <option value="PDP">Penelitian Dosen Pemula (PDP)</option>
            <option value="PKM">Pengabdian Kepada Masyarakat (PKM)</option>
          </select>

          <select
            className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
            value={filterProdi}
            onChange={(e) => setFilterProdi(e.target.value as any)}
          >
            <option value="all">Semua Program Studi</option>
            <option value="Teknik Informatika">Teknik Informatika</option>
            <option value="Sistem Informasi">Sistem Informasi</option>
          </select>

          <select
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
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#52647A]">
                    Tidak ditemukan usulan dengan kriteria pencarian yang dipilih.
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
                        <div className="font-bold text-[#043975] text-xs">
                          {item.id}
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
                          <a
                            href={item.driveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] hover:bg-[#F4F6F9] rounded-md transition-colors shadow-2xs"
                            title="Buka Berkas Surat Tugas di Google Drive"
                          >
                            <svg
                              className="w-3.5 h-3.5 shrink-0"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                              <polyline points="15 3 21 3 21 9" />
                              <line x1="10" y1="14" x2="21" y2="3" />
                            </svg>
                            <span>Unduh PDF</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenIssueModal(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#043975] hover:bg-[#032B59] rounded-md shadow-xs transition-colors"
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
                  Pencatatan nomor agenda surat resmi dan penautan berkas Surat
                  Tugas di Google Drive ({selectedItem.id})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="text-[#64748B] hover:text-[#172B43] p-1 rounded-md"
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
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Target Summary Card */}
              <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-3.5 space-y-2">
                <div className="font-bold text-[#043975] text-xs leading-snug">
                  {selectedItem.judul}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#52647A]">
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
                      {selectedItem.danaDisetujui !== '—'
                        ? selectedItem.danaDisetujui
                        : selectedItem.pagu}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Form Sumber Dana, Jenis & Tahun Dokumen */}
              <div>
                <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                  Sumber Pendanaan <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                  value={sumberDana}
                  onChange={(e) =>
                    setSumberDana(e.target.value as 'INTERNAL' | 'EKSTERNAL' | 'MANDIRI')
                  }
                >
                  <option value="INTERNAL">INTERNAL (Dana Kampus)</option>
                  <option value="EKSTERNAL">EKSTERNAL (Hibah Luar)</option>
                  <option value="MANDIRI">MANDIRI</option>
                </select>
                <span className="text-[10px] text-[#64748B] mt-1 block">
                  Wajib ditetapkan sebelum penomoran otomatis SK/ST diterbitkan.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Jenis Dokumen <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    value={jenisDok}
                    onChange={(e) => setJenisDok(e.target.value as 'ST' | 'SK')}
                  >
                    <option value="ST">Surat Tugas (ST)</option>
                    <option value="SK">Surat Keputusan (SK)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Tahun Penomoran <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={2020}
                    max={2100}
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    value={tahunDok}
                    onChange={(e) => setTahunDok(Number(e.target.value) || new Date().getFullYear())}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#C9D3DF] flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 text-xs font-semibold text-[#52647A] hover:bg-slate-200/60 rounded-md transition-colors disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmIssue}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#043975] hover:bg-[#032B59] rounded-md shadow-xs transition-colors disabled:opacity-60"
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
                <span>{isSubmitting ? 'Menerbitkan...' : `Simpan & Terbitkan ${jenisDok}`}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
