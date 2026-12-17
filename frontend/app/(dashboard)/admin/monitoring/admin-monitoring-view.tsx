'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  INITIAL_MONITORING_PROPOSALS,
  ProposalMonitoringItem,
  KeputusanStatus,
  ReviewerRecommendation,
  ReviewerFeedback,
} from '@/lib/data/admin-monitoring-data';

const PETA_KEPUTUSAN: Record<string, KeputusanStatus> = {
  LOLOS: "Lolos",
  SELESAI: "Lolos",
  PERLU_REVISI: "Revisi",
  PERLU_KEPUTUSAN: "Menunggu Pleno",
  DITOLAK: "Ditolak",
  DRAFT: "Belum Lengkap",
  MENUNGGU_VERIFIKASI_KAPRODI: "Belum Lengkap",
  MENUNGGU_VERIFIKASI_ADMIN: "Belum Lengkap",
  MENUNGGU_REVIEW: "Menunggu Pleno",
  MENUNGGU_SK_ST: "Menunggu Pleno",
};

const PETA_SKEMA: Record<string, { skema: "PDP" | "PKM"; full: string }> = {
  PENELITIAN: { skema: "PDP", full: "Penelitian Dosen Pemula" },
  PENGABDIAN: { skema: "PKM", full: "Pengabdian kepada Masyarakat" },
  KKN: { skema: "PDP", full: "Kuliah Kerja Nyata" },
};

const PETA_REKOM: Record<string, ReviewerRecommendation> = {
  TERIMA: "Setuju",
  REVISI: "Revisi",
  TOLAK: "Ditolak",
};

export function AdminMonitoringView() {
  const [proposals, setProposals] = useState<ProposalMonitoringItem[]>(
    []
  );

  // Data asli: daftar proposal + feedback reviewer per proposal
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/proposal?per=100");
        const b = await r.json();
        if (batal || b?.status !== "success" || !Array.isArray(b.data?.proposals)) return;
        const props = b.data.proposals as Array<Record<string, any>>;

        type PenugasanItem = {
          urutanReviewer?: number;
          skor?: number | null;
          rekomendasi?: string | null;
          reviewer?: { nidn?: string; nama?: string };
        };
        const detail = await Promise.all(
          props.map(async p => {
            try {
              const rr = await fetch(`/api/proposal/${p.id}/reviewer`);
              const bb = await rr.json();
              const list = (bb?.data?.penugasan ?? []) as PenugasanItem[];
              return [...list].sort((a, b) => (a.urutanReviewer ?? 0) - (b.urutanReviewer ?? 0));
            } catch { return [] as PenugasanItem[]; }
          })
        );

        if (batal) return;
        setProposals(props.map((p, i) => {
          const sk = PETA_SKEMA[p.jenis] ?? { skema: "PDP" as const, full: p.jenis ?? "—" };
          const keputusan = PETA_KEPUTUSAN[p.status] ?? "Belum Lengkap";
          const lolos = p.status === "LOLOS" || p.status === "SELESAI" || p.status === "MENUNGGU_SK_ST";
          const ang = p.anggaran ? `Rp${Number(p.anggaran).toLocaleString("id-ID")}` : "—";
          const fb = detail[i];
          const buatFb = (urutan: number, idx: number): ReviewerFeedback => {
            const item = fb.find(x => x.urutanReviewer === urutan) ?? fb[idx];
            return {
              nama: item?.reviewer?.nama ?? "—",
              rekomendasi: (item?.rekomendasi ? PETA_REKOM[item.rekomendasi] : undefined) ?? "Menunggu",
              catatan: typeof item?.skor === "number" ? `Skor: ${item.skor}` : undefined,
            };
          };
          return {
            id: p.id,
            judul: p.judul ?? "",
            skema: sk.skema,
            skemaFull: sk.full,
            pagu: ang,
            paguNominal: Number(p.anggaran ?? 0),
            pengusulNama: p.dosen?.nama ?? "—",
            prodi: (p.programStudi?.nama ?? "—") as ProposalMonitoringItem["prodi"],
            reviewer1: buatFb(1, 0),
            reviewer2: buatFb(2, 1),
            statusKeputusan: keputusan,
            subStatus: (p.status ?? "").replaceAll("_", " "),
            plafonDisetujui: lolos ? ang : "—",
            catatanBeritaAcara: undefined,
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
  const [filterStatus, setFilterStatus] = useState<'all' | KeputusanStatus>('all');

  // Modal State
  const [selectedProposal, setSelectedProposal] =
    useState<ProposalMonitoringItem | null>(null);
  const [modalStatus, setModalStatus] = useState<KeputusanStatus>('Lolos');
  const [modalDana, setModalDana] = useState('');
  const [modalBeritaAcara, setModalBeritaAcara] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Metrics calculation
  const metrics = useMemo(() => {
    const total = proposals.length;
    const pdpCount = proposals.filter((p) => p.skema === 'PDP').length;
    const pkmCount = proposals.filter((p) => p.skema === 'PKM').length;
    const lolos = proposals.filter((p) => p.statusKeputusan === 'Lolos').length;
    const revisi = proposals.filter((p) => p.statusKeputusan === 'Revisi').length;
    const pleno = proposals.filter(
      (p) => p.statusKeputusan === 'Menunggu Pleno'
    ).length;

    return { total, pdpCount, pkmCount, lolos, revisi, pleno };
  }, [proposals]);

  // Filtered proposals
  const filteredProposals = useMemo(() => {
    return proposals.filter((item) => {
      if (filterSkema !== 'all' && item.skema !== filterSkema) return false;
      if (filterProdi !== 'all' && item.prodi !== filterProdi) return false;
      if (filterStatus !== 'all' && item.statusKeputusan !== filterStatus)
        return false;

      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchTitle = item.judul.toLowerCase().includes(query);
        const matchAuthor = item.pengusulNama.toLowerCase().includes(query);
        const matchId = item.id.toLowerCase().includes(query);
        const matchSkema = item.skemaFull.toLowerCase().includes(query);
        if (!matchTitle && !matchAuthor && !matchId && !matchSkema) return false;
      }

      return true;
    });
  }, [proposals, filterSkema, filterProdi, filterStatus, searchQuery]);

  // Handle open modal
  const handleOpenModal = (item: ProposalMonitoringItem) => {
    setSelectedProposal(item);
    setModalStatus(item.statusKeputusan);
    setModalDana(item.plafonDisetujui);
    setModalBeritaAcara(item.catatanBeritaAcara || '');
  };

  // Handle save decision
  const handleSaveDecision = async () => {
    if (!selectedProposal || isSubmitting) return;

    const PETA_KEPUTUSAN_API: Partial<Record<KeputusanStatus, 'LOLOS' | 'REVISI' | 'DITOLAK'>> = {
      Lolos: 'LOLOS',
      Revisi: 'REVISI',
      Ditolak: 'DITOLAK',
    };
    const keputusanAkhir = PETA_KEPUTUSAN_API[modalStatus];
    if (!keputusanAkhir) {
      showToast('Pilih keputusan akhir (Lolos, Revisi, atau Ditolak) untuk menyimpan hasil pleno.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/proposal/${selectedProposal.id}/keputusan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          keputusanAkhir,
          ...(modalBeritaAcara.trim() ? { catatan: modalBeritaAcara.trim() } : {}),
        }),
      });
      const body = await res.json();
      if (body?.status !== 'success') {
        showToast(body?.detail ?? `Gagal menyimpan keputusan (status ${res.status}).`);
        return;
      }

      const statusServer = (body?.data?.proposal?.status as string | undefined) ?? '';
      let subText = statusServer ? statusServer.replaceAll('_', ' ') : selectedProposal.subStatus;
      if (modalStatus === 'Lolos') {
        subText = `Plafon: ${modalDana || selectedProposal.pagu}`;
      } else if (modalStatus === 'Revisi') {
        subText = 'Perlu Revisi Pengusul';
      } else if (modalStatus === 'Ditolak') {
        subText = 'Tidak Memenuhi Syarat';
      }

      setProposals((prev) =>
        prev.map((p) => {
          if (p.id === selectedProposal.id) {
            return {
              ...p,
              statusKeputusan: modalStatus,
              subStatus: subText,
              plafonDisetujui: modalDana,
              catatanBeritaAcara: modalBeritaAcara,
            };
          }
          return p;
        })
      );

      showToast(
        `Keputusan pleno untuk ${selectedProposal.id} berhasil disimpan (${keputusanAkhir}).`
      );
      setSelectedProposal(null);
    } catch (e) {
      showToast(`Gagal menghubungi server: ${String(e).slice(0, 100)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Status color helper for reviewer recommendation
  const getRecommendationStyle = (rec: ReviewerRecommendation) => {
    switch (rec) {
      case 'Setuju':
        return 'text-[#166534] font-bold';
      case 'Revisi':
        return 'text-[#854D0E] font-bold';
      case 'Ditolak':
        return 'text-[#B42318] font-bold';
      case 'Menunggu':
      default:
        return 'text-slate-500 italic font-medium';
    }
  };

  // Status badge helper for LPPM Decision
  const getStatusBadge = (status: KeputusanStatus) => {
    switch (status) {
      case 'Lolos':
        return {
          label: 'DISETUJUI (SIAP ST)',
          className: 'text-[#166534] font-bold text-xs tracking-wider',
        };
      case 'Menunggu Pleno':
        return {
          label: 'MENUNGGU PLENO',
          className: 'text-[#854D0E] font-bold text-xs tracking-wider',
        };
      case 'Revisi':
        return {
          label: 'PERLU REVISI',
          className: 'text-[#B45309] font-bold text-xs tracking-wider',
        };
      case 'Ditolak':
        return {
          label: 'DITOLAK',
          className: 'text-[#B42318] font-bold text-xs tracking-wider',
        };
      case 'Belum Lengkap':
      default:
        return {
          label: 'SEDANG DITELAAH',
          className: 'text-[#043975] font-bold text-xs tracking-wider',
        };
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

      {/* Top Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172B43] tracking-tight">
            Hasil Review Usulan Proposal
          </h1>
          <p className="text-sm text-[#52647A] mt-1">
            Rekapitulasi rekomendasi telaah reviewer dan penetapan keputusan
            kelayakan pendanaan usulan proposal.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/admin/surat-tugas"
            className="inline-flex items-center gap-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold px-4 py-2.5 rounded-md shadow-sm transition-colors"
          >
            <svg
              className="w-4 h-4"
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
            <span>Terbitkan Surat Tugas</span>
          </Link>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Total Usulan Masuk
          </div>
          <div className="text-3xl font-extrabold text-[#043975]">
            {metrics.total}
          </div>
          <div className="text-xs text-[#64748B]">
            PDP: {metrics.pdpCount} usulan · PKM: {metrics.pkmCount} usulan
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Rekomendasi Disetujui
          </div>
          <div className="text-3xl font-extrabold text-[#176443]">
            {metrics.lolos}
          </div>
          <div className="text-xs text-[#176443] font-semibold">
            R1 & R2 Setuju (Siap Terbit Surat Tugas)
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Perlu Revisi Pengusul
          </div>
          <div className="text-3xl font-extrabold text-[#B45309]">
            {metrics.revisi}
          </div>
          <div className="text-xs text-[#64748B]">
            Dikembalikan untuk perbaikan
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Agenda Sidang Pleno
          </div>
          <div className="text-3xl font-extrabold text-[#043975]">
            {metrics.pleno}
          </div>
          <div className="text-xs text-[#64748B]">
            Perbedaan rekomendasi reviewer
          </div>
        </div>
      </div>

      {/* Guide Banner Notice */}
      <div className="bg-[#F0F7FF] border border-[#BFDBFE] rounded-xl p-4 flex items-start gap-3.5 text-xs text-[#1E3A8A] leading-relaxed shadow-xs">
        <svg
          className="w-5 h-5 shrink-0 text-[#2563EB] mt-0.5"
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
          <strong className="font-bold text-[#1E3A8A]">
            Panduan Penetapan Hasil Telaah:
          </strong>{' '}
          Usulan dengan rekomendasi sepakat <em>Setuju</em> dapat langsung diproses
          ke penerbitan Surat Tugas (ST). Usulan dengan rekomendasi <em>Revisi</em>{' '}
          dikembalikan kepada pengusul untuk perbaikan. Apabila terdapat perbedaan
          rekomendasi antardua reviewer, usulan dialihkan ke <em>Rapat Pleno LPPM</em>{' '}
          untuk penetapan akhir kelayakan.
        </div>
      </div>

      {/* Filter & Search Card */}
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
            placeholder="Cari judul, pengusul, skema, atau ID usulan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Dropdown Filters */}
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
            <option value="all">Semua Status Keputusan</option>
            <option value="Lolos">Disetujui (Siap ST)</option>
            <option value="Revisi">Perlu Revisi Pengusul</option>
            <option value="Menunggu Pleno">Perbedaan Rekomendasi (Pleno)</option>
            <option value="Ditolak">Tidak Disetujui (Ditolak)</option>
            <option value="Belum Lengkap">Sedang Ditelaah Reviewer</option>
          </select>
        </div>
      </div>

      {/* Proposals Monitoring Table */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b-2 border-[#C9D3DF] text-[#043975] uppercase tracking-wider font-bold">
                <th className="py-3 px-5 w-36">Kode & Pagu</th>
                <th className="py-3 px-5">Usulan & Tim Pengusul</th>
                <th className="py-3 px-5 w-64">Hasil Telaah Reviewer</th>
                <th className="py-3 px-5 w-52">Keputusan LPPM</th>
                <th className="py-3 px-5 w-36 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {filteredProposals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#52647A]">
                    Tidak ditemukan usulan dengan kriteria pencarian yang dipilih.
                  </td>
                </tr>
              ) : (
                filteredProposals.map((item) => {
                  const badge = getStatusBadge(item.statusKeputusan);
                  const isPleno = item.statusKeputusan === 'Menunggu Pleno';
                  const isBelumLengkap = item.statusKeputusan === 'Belum Lengkap';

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

                      {/* Usulan & Pengusul */}
                      <td className="py-4 px-5 align-top">
                        <div className="font-bold text-[#043975] leading-snug text-xs line-clamp-2">
                          {item.judul}
                        </div>
                        <div className="text-[11px] text-[#52647A] mt-1">
                          Pengusul:{' '}
                          <span className="font-semibold text-[#172B43]">
                            {item.pengusulNama}
                          </span>{' '}
                          · {item.prodi}
                        </div>
                      </td>

                      {/* Hasil Telaah Reviewer */}
                      <td className="py-4 px-5 align-top">
                        <div className="space-y-1 text-xs">
                          <div>
                            <span className="font-bold text-[#52647A]">1.</span>{' '}
                            {item.reviewer1.nama} ·{' '}
                            <span
                              className={getRecommendationStyle(
                                item.reviewer1.rekomendasi
                              )}
                            >
                              {item.reviewer1.rekomendasi}
                            </span>{' '}
                            {item.reviewer1.tanggal && (
                              <span className="text-[#64748B] text-[11px]">
                                ({item.reviewer1.tanggal})
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-[#52647A]">2.</span>{' '}
                            {item.reviewer2.nama} ·{' '}
                            <span
                              className={getRecommendationStyle(
                                item.reviewer2.rekomendasi
                              )}
                            >
                              {item.reviewer2.rekomendasi === 'Menunggu'
                                ? 'Menunggu telaah'
                                : item.reviewer2.rekomendasi}
                            </span>{' '}
                            {item.reviewer2.tanggal && (
                              <span className="text-[#64748B] text-[11px]">
                                ({item.reviewer2.tanggal})
                              </span>
                            )}
                            {item.reviewer2.batasWaktu && (
                              <span className="text-[#64748B] text-[11px]">
                                (Batas: {item.reviewer2.batasWaktu})
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Keputusan LPPM */}
                      <td className="py-4 px-5 align-top">
                        <div className={badge.className}>{badge.label}</div>
                        <div className="text-[11px] text-[#52647A] mt-0.5">
                          {item.subStatus}
                        </div>
                      </td>

                      {/* Aksi */}
                      <td className="py-4 px-5 align-middle text-right">
                        {isBelumLengkap ? (
                          <button
                            type="button"
                            onClick={() =>
                              showToast(
                                `Surat pengingat telaah telah dikirimkan ke email ${item.reviewer2.nama}.`
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] hover:bg-[#F4F6F9] rounded-md transition-colors"
                          >
                            Ingatkan Reviewer
                          </button>
                        ) : isPleno ? (
                          <button
                            type="button"
                            onClick={() => handleOpenModal(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#043975] hover:bg-[#032B59] rounded-md shadow-xs transition-colors"
                          >
                            Tinjau Pleno
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenModal(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] hover:bg-[#F4F6F9] rounded-md transition-colors"
                          >
                            Detail & Putusan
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

      {/* MODAL DETAIL REKAP & PENETAPAN KEPUTUSAN FINAL */}
      {selectedProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-[#C9D3DF] max-w-2xl w-full flex flex-col overflow-hidden max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#C9D3DF] flex items-center justify-between bg-white">
              <div>
                <h3 className="font-bold text-sm text-[#043975]">
                  Rekapitulasi Hasil Telaah & Penetapan Keputusan ({selectedProposal.id})
                </h3>
                <p className="text-[11px] text-[#52647A] mt-0.5">
                  Bandingkan hasil telaah kedua reviewer independen untuk penetapan
                  kelayakan pendanaan LPPM
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProposal(null)}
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
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Summary Box */}
              <div className="bg-[#EAF3FA] border border-[#C9D3DF] rounded-lg p-3.5 space-y-1">
                <div className="font-bold text-[#043975] text-xs leading-snug">
                  {selectedProposal.judul}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 text-[11px] text-[#52647A] pt-1">
                  <span>
                    Ketua Pengusul:{' '}
                    <strong className="text-[#172B43]">
                      {selectedProposal.pengusulNama}
                    </strong>
                  </span>
                  <span>
                    Program Studi:{' '}
                    <strong className="text-[#172B43]">
                      {selectedProposal.prodi}
                    </strong>
                  </span>
                  <span>
                    Pagu Pengajuan:{' '}
                    <strong className="text-[#172B43]">
                      {selectedProposal.pagu}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Reviewer Comparison Cards */}
              <div className="space-y-2">
                <div className="font-bold text-[#043975]">
                  Rekomendasi & Catatan Telaah Reviewer:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Reviewer 1 */}
                  <div className="bg-white border border-[#C9D3DF] rounded-lg p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#52647A]">
                        Reviewer 1
                      </span>
                      <span
                        className={getRecommendationStyle(
                          selectedProposal.reviewer1.rekomendasi
                        )}
                      >
                        {selectedProposal.reviewer1.rekomendasi.toUpperCase()}
                      </span>
                    </div>
                    <div className="font-semibold text-[#043975]">
                      {selectedProposal.reviewer1.nama}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-[#52647A] mb-1">
                        Catatan Telaah:
                      </div>
                      <div className="text-[11px] text-[#172B43] bg-[#F8FAFC] border border-[#E4E9F0] p-2.5 rounded leading-relaxed italic">
                        &quot;
                        {selectedProposal.reviewer1.catatan ||
                          'Tidak ada catatan tambahan.'}
                        &quot;
                      </div>
                    </div>
                  </div>

                  {/* Reviewer 2 */}
                  <div className="bg-white border border-[#C9D3DF] rounded-lg p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between border-b border-[#E4E9F0] pb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#52647A]">
                        Reviewer 2
                      </span>
                      <span
                        className={getRecommendationStyle(
                          selectedProposal.reviewer2.rekomendasi
                        )}
                      >
                        {selectedProposal.reviewer2.rekomendasi === 'Menunggu'
                          ? 'MENUNGGU'
                          : selectedProposal.reviewer2.rekomendasi.toUpperCase()}
                      </span>
                    </div>
                    <div className="font-semibold text-[#043975]">
                      {selectedProposal.reviewer2.nama}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-[#52647A] mb-1">
                        Catatan Telaah:
                      </div>
                      <div className="text-[11px] text-[#172B43] bg-[#F8FAFC] border border-[#E4E9F0] p-2.5 rounded leading-relaxed italic">
                        &quot;
                        {selectedProposal.reviewer2.catatan ||
                          (selectedProposal.reviewer2.rekomendasi === 'Menunggu'
                            ? 'Reviewer belum mengirimkan hasil penilaian.'
                            : 'Tidak ada catatan tambahan.')}
                        &quot;
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Formulir Penetapan Keputusan LPPM */}
              <div className="border-t border-[#C9D3DF] pt-4 space-y-3.5">
                <div className="font-bold text-xs text-[#043975]">
                  Formulir Penetapan Keputusan LPPM:
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Status Akhir Usulan <span className="text-red-500">*</span>
                    </label>
                    <select
                      className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                      value={modalStatus}
                      onChange={(e) =>
                        setModalStatus(e.target.value as KeputusanStatus)
                      }
                    >
                      <option value="Lolos">
                        Disetujui Didanai (Teruskan ke Penerbitan ST)
                      </option>
                      <option value="Revisi">
                        Dikembalikan untuk Revisi (Perbaikan Pengusul)
                      </option>
                      <option value="Menunggu Pleno">
                        Alihkan ke Agenda Sidang Pleno LPPM
                      </option>
                      <option value="Ditolak">
                        Tidak Didanai (Tidak Memenuhi Syarat)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Alokasi Dana yang Disetujui
                    </label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                      value={modalDana}
                      onChange={(e) => setModalDana(e.target.value)}
                      placeholder="Contoh: Rp 14.500.000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Catatan Berita Acara / Arahan Revisi
                  </label>
                  <textarea
                    rows={3}
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    placeholder="Tuliskan catatan pertimbangan pleno atau rincian poin perbaikan yang wajib dipenuhi pengusul."
                    value={modalBeritaAcara}
                    onChange={(e) => setModalBeritaAcara(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#C9D3DF] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedProposal(null)}
                className="px-4 py-2 text-xs font-semibold text-[#52647A] hover:bg-slate-200/60 rounded-md transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSaveDecision}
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
                <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Keputusan'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
