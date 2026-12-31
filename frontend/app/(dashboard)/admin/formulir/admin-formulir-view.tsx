'use client';

import React, { useState, useMemo } from 'react';
import {
  FormFieldConfig,
  JenisProposal,
  TipeInput,
} from "@/lib/data/admin-formulir-data";

function slugify(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

export function AdminFormulirView() {
  const [fields, setFields] = useState<FormFieldConfig[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [showPreview, setShowPreview] = useState(true);

  // Data asli dari backend
  React.useEffect(() => {
    let batal = false;
    setLoading(true);
    setErrorMsg(null);
    (async () => {
      try {
        const r = await fetch("/api/admin/form-field", { credentials: "include" });
        const b = await r.json().catch(() => null);
        if (batal) return;
        if (!r.ok || b?.status !== "success" || !Array.isArray(b.data?.fields)) {
          setErrorMsg(b?.detail ?? `Gagal memuat konfigurasi formulir (HTTP ${r.status}).`);
          return;
        }
        setFields(b.data.fields.map((f: { id: string; jenisProposal: string; label: string; tipeInput: string; opsi?: string[] | { pilihan?: string[] } | null; wajib: boolean; urutan: number }) => ({
          id: f.id,
          jenis_proposal: (f.jenisProposal === "PENGABDIAN" ? "pengabdian" : f.jenisProposal === "KKN" ? "kkn" : "penelitian") as JenisProposal,
          field_name: slugify(f.label),
          label: f.label,
          tipe_input: (["text", "textarea", "select", "number", "file"].includes(f.tipeInput) ? f.tipeInput : "text") as TipeInput,
          opsi: Array.isArray(f.opsi)
            ? f.opsi
            : Array.isArray(f.opsi?.pilihan)
              ? f.opsi.pilihan
              : undefined,
          wajib: !!f.wajib,
          urutan: f.urutan ?? 0,
        })));
      } catch {
        if (!batal) setErrorMsg("Tidak dapat terhubung ke server LPPM.");
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => { batal = true; };
  }, [reloadTick]);

  // Filters & Tabs
  const [activeTab, setActiveTab] = useState<'all' | JenisProposal>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | TipeInput>('all');
  const [filterRequired, setFilterRequired] = useState<'all' | 'true' | 'false'>('all');

  // Preview Scheme Toggle
  const [previewScheme, setPreviewScheme] = useState<JenisProposal>('penelitian');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  // Form State
  const [formScheme, setFormScheme] = useState<JenisProposal>('penelitian');
  const [formType, setFormType] = useState<TipeInput>('text');
  const [formLabel, setFormLabel] = useState('');
  const [formKey, setFormKey] = useState('');
  const [formOrder, setFormOrder] = useState<number>(1);
  const [formOptionsText, setFormOptionsText] = useState('');
  const [formHelp, setFormHelp] = useState('');
  const [formRequired, setFormRequired] = useState(false);

  // Delete Confirm Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [fieldToDelete, setFieldToDelete] = useState<FormFieldConfig | null>(null);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  React.useEffect(() => {
    if (!isModalOpen && !isDeleteModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setIsDeleteModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, isDeleteModalOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // KPI Metrics Calculation
  const metrics = useMemo(() => {
    const total = fields.length;
    const penelitian = fields.filter((f) => f.jenis_proposal === 'penelitian').length;
    const pengabdian = fields.filter((f) => f.jenis_proposal === 'pengabdian').length;
    const kkn = fields.filter((f) => f.jenis_proposal === 'kkn').length;
    const required = fields.filter((f) => f.wajib).length;

    return { total, penelitian, pengabdian, kkn, required };
  }, [fields]);

  // Filtered Fields List
  const filteredFields = useMemo(() => {
    const schemeOrder: Record<JenisProposal, number> = {
      penelitian: 0,
      pengabdian: 1,
      kkn: 2,
    };
    const result = fields.filter((f) => {
      if (activeTab !== 'all' && f.jenis_proposal !== activeTab) return false;
      if (filterType !== 'all' && f.tipe_input !== filterType) return false;
      if (filterRequired !== 'all') {
        const isReq = filterRequired === 'true';
        if (f.wajib !== isReq) return false;
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchLabel = f.label.toLowerCase().includes(q);
        const matchKey = f.field_name.toLowerCase().includes(q);
        if (!matchLabel && !matchKey) return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      if (activeTab === 'all' && a.jenis_proposal !== b.jenis_proposal) {
        return schemeOrder[a.jenis_proposal] - schemeOrder[b.jenis_proposal];
      }
      return a.urutan - b.urutan;
    });
  }, [fields, activeTab, filterType, filterRequired, searchQuery]);

  // Relevant fields for Live Preview
  const previewFields = useMemo(() => {
    return fields
      .filter((f) => f.jenis_proposal === previewScheme)
      .sort((a, b) => a.urutan - b.urutan);
  }, [fields, previewScheme]);

  // Open Modal for Add
  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setSelectedFieldId(null);
    const targetScheme = activeTab === 'all' ? 'penelitian' : activeTab;
    setFormScheme(targetScheme);
    setFormType('text');
    setFormLabel('');
    setFormKey('');
    const nextOrder =
      fields.filter((f) => f.jenis_proposal === targetScheme).length + 1;
    setFormOrder(nextOrder);
    setFormOptionsText('');
    setFormHelp('');
    setFormRequired(false);
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEditModal = (field: FormFieldConfig) => {
    setIsEditMode(true);
    setSelectedFieldId(field.id);
    setFormScheme(field.jenis_proposal);
    setFormType(field.tipe_input);
    setFormLabel(field.label);
    setFormKey(field.field_name);
    setFormOrder(field.urutan);
    setFormOptionsText((field.opsi || []).join('\n'));
    setFormHelp(field.help_text || '');
    setFormRequired(field.wajib);
    setIsModalOpen(true);
  };

  // Auto-slugify label to key
  const handleLabelChange = (val: string) => {
    setFormLabel(val);
    if (!isEditMode) {
      const slug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .substring(0, 32);
      setFormKey(slug);
    }
  };

  // Save Field Configuration
  const handleSaveField = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formLabel.trim() || !formKey.trim()) {
      showToast('Label pertanyaan dan Nama Kunci JSON wajib diisi.');
      return;
    }

    let opsi: string[] = [];
    if (formType === 'select') {
      opsi = formOptionsText
        .split('\n')
        .map((o) => o.trim())
        .filter((o) => o.length > 0);
      if (opsi.length === 0) {
        showToast('Mohon masukkan minimal satu pilihan dropdown untuk tipe select.');
        return;
      }
    }

    const payload = {
      jenisProposal: formScheme.toUpperCase(),
      label: formLabel.trim(),
      tipeInput: formType,
      opsi: formType === 'select' ? opsi : null,
      wajib: formRequired,
      urutan: Number(formOrder) || 0,
    };

    try {
      if (isEditMode && selectedFieldId) {
        const res = await fetch(`/api/admin/form-field/${selectedFieldId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
        const body = await res.json();
        if (body?.status !== 'success') {
          showToast(`Gagal memperbarui field: ${body?.detail ?? `Status ${res.status}`}`);
          return;
        }
        setFields((prev) =>
          prev.map((f) =>
            f.id === selectedFieldId
              ? {
                  ...f,
                  jenis_proposal: formScheme,
                  tipe_input: formType,
                  label: formLabel.trim(),
                  field_name: formKey.trim(),
                  urutan: formOrder,
                  help_text: formHelp.trim(),
                  wajib: formRequired,
                  opsi,
                }
              : f
          )
        );
        showToast(`Field "${formLabel.trim()}" berhasil diperbarui di database.`);
      } else {
        const res = await fetch('/api/admin/form-field', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
        const body = await res.json();
        if (body?.status !== 'success') {
          showToast(`Gagal menambah field: ${body?.detail ?? `Status ${res.status}`}`);
          return;
        }
        const saved = body.data?.field;
        const newField: FormFieldConfig = {
          id: saved?.id ?? `ffc-${Date.now().toString().slice(-6)}`,
          jenis_proposal: formScheme,
          tipe_input: formType,
          label: saved?.label ?? formLabel.trim(),
          field_name: formKey.trim(),
          urutan: saved?.urutan ?? formOrder,
          help_text: formHelp.trim(),
          wajib: saved?.wajib ?? formRequired,
          opsi,
        };
        setFields((prev) => [...prev, newField]);
        showToast(`Field baru "${formLabel.trim()}" berhasil disimpan ke database.`);
      }
      setIsModalOpen(false);
    } catch {
      showToast('Tidak dapat terhubung ke server LPPM.');
    }
  };

  // Open Delete Confirmation
  const handleOpenDeleteModal = (field: FormFieldConfig) => {
    setFieldToDelete(field);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (fieldToDelete) {
      try {
        const res = await fetch(`/api/admin/form-field/${fieldToDelete.id}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        const body = await res.json();
        if (body?.status !== 'success') {
          showToast(`Gagal menghapus field: ${body?.detail ?? `Status ${res.status}`}`);
          setIsDeleteModalOpen(false);
          setFieldToDelete(null);
          return;
        }
        setFields((prev) => prev.filter((f) => f.id !== fieldToDelete.id));
        showToast(`Field "${fieldToDelete.label}" berhasil dihapus dari database.`);
      } catch {
        showToast('Tidak dapat terhubung ke server LPPM.');
      }
    }
    setIsDeleteModalOpen(false);
    setFieldToDelete(null);
  };

  // Re-order Field (Up or Down) & simpan ke database
  const handleMoveOrder = async (id: string, delta: number) => {
    const targetField = fields.find((f) => f.id === id);
    if (!targetField) return;

    const sameScheme = fields
      .filter((f) => f.jenis_proposal === targetField.jenis_proposal)
      .sort((a, b) => a.urutan - b.urutan);

    const pos = sameScheme.findIndex((f) => f.id === id);
    const targetPos = pos + delta;

    if (targetPos < 0 || targetPos >= sameScheme.length) return;
    const neighbor = sameScheme[targetPos];
    const newTargetOrder = neighbor.urutan === targetField.urutan ? targetPos + 1 : neighbor.urutan;
    const newNeighborOrder = neighbor.urutan === targetField.urutan ? pos + 1 : targetField.urutan;
    const prevSnapshot = fields;

    setFields((prev) =>
      prev.map((f) => {
        if (f.id === targetField.id) return { ...f, urutan: newTargetOrder };
        if (f.id === neighbor.id) return { ...f, urutan: newNeighborOrder };
        return f;
      })
    );

    try {
      const [r1, r2] = await Promise.all([
        fetch(`/api/admin/form-field/${targetField.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ urutan: newTargetOrder }),
        }),
        fetch(`/api/admin/form-field/${neighbor.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ urutan: newNeighborOrder }),
        }),
      ]);
      if (!r1.ok || !r2.ok) {
        setFields(prevSnapshot);
        showToast('Gagal menyimpan perubahan urutan field ke database.');
        return;
      }
      showToast('Urutan field berhasil disimpan.');
    } catch {
      setFields(prevSnapshot);
      showToast('Tidak dapat terhubung ke server saat menyimpan urutan.');
    }
  };

  // Helper for friendly type name
  const getTypeName = (type: TipeInput) => {
    switch (type) {
      case 'textarea':
        return 'Paragraf / Uraian';
      case 'select':
        return 'Dropdown Pilihan';
      case 'number':
        return 'Angka / Numerik';
      case 'file':
        return 'Berkas / File';
      case 'text':
      default:
        return 'Teks Singkat';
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

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172B43] tracking-tight">
            Konfigurasi Formulir Proposal Dinamis
          </h1>
          <p className="text-sm text-[#52647A] mt-1 max-w-2xl">
            Sesuaikan atribut instrumen formulir pengajuan proposal dosen
            (penelitian dan pengabdian) secara fleksibel tanpa perlu mengubah kode
            sumber aplikasi.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-[#EAF3FA] text-[#043975] border border-[#C9D3DF] text-xs font-semibold px-3.5 py-2.5 rounded-md transition-colors cursor-pointer"
          >
            <span>{showPreview ? 'Sembunyikan Pratinjau' : 'Lihat Pratinjau'}</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold px-4 py-2.5 rounded-md shadow-sm transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Tambah Field Baru</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Total Field Aktif
          </div>
          <div className="text-3xl font-extrabold text-[#043975]">
            {metrics.total}
          </div>
          <div className="text-xs text-[#64748B]">Instrumen formulir aktif</div>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Field Penelitian
          </div>
          <div className="text-3xl font-extrabold text-[#026AA7]">
            {metrics.penelitian}
          </div>
          <div className="text-xs text-[#64748B]">Skema Riset Dosen</div>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Pengabdian & KKN
          </div>
          <div className="text-3xl font-extrabold text-[#166534]">
            {metrics.pengabdian + metrics.kkn}
          </div>
          <div className="text-xs text-[#64748B]">
            PKM: {metrics.pengabdian} · KKN: {metrics.kkn}
          </div>
        </div>

        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Field Wajib Diisi
          </div>
          <div className="text-3xl font-extrabold text-[#B42318]">
            {metrics.required}
          </div>
          <div className="text-xs text-[#64748B]">Mandatory oleh pengusul</div>
        </div>
      </div>

      {/* Split Grid: Table (Left) + Live Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel: Table of Fields */}
        <div className={`${showPreview ? 'lg:col-span-8' : 'lg:col-span-12'} bg-white border border-[#C9D3DF] rounded-xl shadow-sm overflow-hidden flex flex-col`}>
          {/* Tabs */}
          <div className="flex items-center gap-1 px-4 pt-2 border-b border-[#C9D3DF] bg-[#FAFBFD] overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'all'
                  ? 'border-[#026AA7] text-[#026AA7] bg-white'
                  : 'border-transparent text-[#52647A] hover:text-[#043975]'
              }`}
            >
              <span>Semua Skema</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EAF3FA] text-[#043975] font-bold">
                {metrics.total}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('penelitian')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'penelitian'
                  ? 'border-[#026AA7] text-[#026AA7] bg-white'
                  : 'border-transparent text-[#52647A] hover:text-[#043975]'
              }`}
            >
              <span>Skema Penelitian</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1E40AF] font-bold">
                {metrics.penelitian}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pengabdian')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'pengabdian'
                  ? 'border-[#026AA7] text-[#026AA7] bg-white'
                  : 'border-transparent text-[#52647A] hover:text-[#043975]'
              }`}
            >
              <span>Skema Pengabdian</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F0FDF4] text-[#166534] font-bold">
                {metrics.pengabdian}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('kkn')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'kkn'
                  ? 'border-[#026AA7] text-[#026AA7] bg-white'
                  : 'border-transparent text-[#52647A] hover:text-[#043975]'
              }`}
            >
              <span>Skema KKN</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FFF5D6] text-[#704B00] font-bold">
                {metrics.kkn}
              </span>
            </button>
          </div>

          {/* Toolbar */}
          <div className="p-3.5 border-b border-[#C9D3DF] flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="flex items-center gap-2.5 bg-[#F4F6F9] border border-[#C9D3DF] rounded-md px-3 py-1.5 w-full sm:w-64">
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
                placeholder="Cari label atau kunci JSON..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-2.5 py-1.5 outline-none focus:border-[#0384D6]"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
              >
                <option value="all">Semua Tipe Input</option>
                <option value="text">Teks Singkat</option>
                <option value="textarea">Paragraf / Uraian</option>
                <option value="select">Dropdown Pilihan</option>
                <option value="number">Angka / Numerik</option>
                <option value="file">Berkas / File</option>
              </select>

              <select
                className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-2.5 py-1.5 outline-none focus:border-[#0384D6]"
                value={filterRequired}
                onChange={(e) => setFilterRequired(e.target.value as any)}
              >
                <option value="all">Semua Sifat</option>
                <option value="true">Wajib</option>
                <option value="false">Opsional</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#C9D3DF] text-[#52647A] uppercase tracking-wider font-bold text-[11px]">
                  <th className="py-3 px-4 w-16 text-center">Urutan</th>
                  <th className="py-3 px-4">Label & Kunci JSON</th>
                  <th className="py-3 px-4 w-28">Skema</th>
                  <th className="py-3 px-4 w-32">Tipe Input</th>
                  <th className="py-3 px-4 w-20">Sifat</th>
                  <th className="py-3 px-4 w-32">Opsi / Petunjuk</th>
                  <th className="py-3 px-4 w-24 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#52647A]">
                      Memuat konfigurasi formulir...
                    </td>
                  </tr>
                ) : errorMsg ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center">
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
                ) : filteredFields.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#52647A]">
                      {fields.length === 0 ? (
                        'Belum ada konfigurasi field dinamis.'
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <span>Tidak ada konfigurasi field yang sesuai filter.</span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('all');
                              setFilterType('all');
                              setFilterRequired('all');
                              setSearchQuery('');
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
                  filteredFields.map((field) => (
                    <tr
                      key={field.id}
                      className="hover:bg-[#F8FAFD] transition-colors"
                    >
                      {/* Urutan */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <span className="font-bold text-xs text-[#043975] w-5">
                            #{field.urutan}
                          </span>
                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              onClick={() => handleMoveOrder(field.id, -1)}
                              aria-label={`Naikkan urutan ${field.label}`}
                              className="p-1.5 rounded hover:bg-[#EAF3FA] text-[#52647A] hover:text-[#043975] transition-colors"
                              title="Naikkan Urutan"
                            >
                              <svg
                                className="w-3 h-3"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              >
                                <polyline points="18 15 12 9 6 15" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveOrder(field.id, 1)}
                              aria-label={`Turunkan urutan ${field.label}`}
                              className="p-1.5 rounded hover:bg-[#EAF3FA] text-[#52647A] hover:text-[#043975] transition-colors"
                              title="Turunkan Urutan"
                            >
                              <svg
                                className="w-3 h-3"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              >
                                <polyline points="6 9 12 15 18 9" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Label & Kunci */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#172B43] text-xs">
                          {field.label}
                        </div>
                        <div className="inline-block font-mono text-[11px] text-[#026AA7] bg-[#EAF3FA] border border-[#BFDBFE] px-1.5 py-0.5 rounded mt-1">
                          {field.field_name}
                        </div>
                      </td>

                      {/* Skema */}
                      <td className="py-3 px-4">
                        {field.jenis_proposal === 'penelitian' ? (
                          <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]">
                            Penelitian
                          </span>
                        ) : field.jenis_proposal === 'kkn' ? (
                          <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-[#FFF5D6] text-[#704B00] border border-[#F5D075]">
                            KKN
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]">
                            Pengabdian
                          </span>
                        )}
                      </td>

                      {/* Tipe Input */}
                      <td className="py-3 px-4 text-[#172B43] font-medium">
                        {getTypeName(field.tipe_input)}
                      </td>

                      {/* Sifat */}
                      <td className="py-3 px-4">
                        {field.wajib ? (
                          <span className="text-[#B42318] font-bold text-xs">
                            Wajib
                          </span>
                        ) : (
                          <span className="text-[#64748B] text-xs">
                            Opsional
                          </span>
                        )}
                      </td>

                      {/* Opsi / Petunjuk */}
                      <td className="py-3 px-4 text-[11px] text-[#64748B]">
                        {field.tipe_input === 'select' && field.opsi?.length ? (
                          <span
                            className="text-[#043975] font-semibold underline cursor-help"
                            title={field.opsi.join(', ')}
                          >
                            {field.opsi.length} opsi pilihan
                          </span>
                        ) : field.help_text ? (
                          <span
                            className="truncate block max-w-32"
                            title={field.help_text}
                          >
                            {field.help_text}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>

                      {/* Aksi */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(field)}
                            aria-label={`Edit ${field.label}`}
                            className="p-2 rounded border border-[#C9D3DF] hover:bg-[#EAF3FA] hover:text-[#043975] hover:border-[#026AA7] transition-colors"
                            title="Edit Konfigurasi Field"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenDeleteModal(field)}
                            aria-label={`Hapus ${field.label}`}
                            className="p-2 rounded border border-[#C9D3DF] hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-colors"
                            title="Hapus Field"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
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

        {/* Right Panel: Live Form Preview (4 Cols) */}
        {showPreview && (
        <div className="lg:col-span-4 bg-white border border-[#C9D3DF] rounded-xl shadow-sm overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-[#C9D3DF] bg-[#F8FAFC] flex items-center justify-between">
            <div className="font-bold text-xs text-[#043975]">
              Live Preview Formulir Dosen
            </div>
            <select
              className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded px-2 py-1 outline-none focus:border-[#0384D6]"
              value={previewScheme}
              onChange={(e) => setPreviewScheme(e.target.value as JenisProposal)}
            >
              <option value="penelitian">Skema Penelitian</option>
              <option value="pengabdian">Skema Pengabdian</option>
              <option value="kkn">Skema KKN</option>
            </select>
          </div>

          {/* Body */}
          <div className="p-4 space-y-4 max-h-[600px] overflow-y-auto text-xs">
            <div className="p-2.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded text-[11px] text-[#1E40AF] leading-relaxed">
              Berikut simulasi bagian{' '}
              <strong>
                &quot;Informasi Tambahan Skema{' '}
                {previewScheme === 'penelitian' ? 'Penelitian' : previewScheme === 'kkn' ? 'KKN' : 'Pengabdian'}&quot;
              </strong>{' '}
              pada wizard formulir pengajuan proposal dosen.
            </div>

            {previewFields.length === 0 ? (
              <div className="py-8 text-center text-[#52647A] text-xs">
                Belum ada field tambahan untuk skema ini.
              </div>
            ) : (
              previewFields.map((f) => (
                <div key={f.id} className="space-y-1.5">
                  <label className="flex items-center justify-between text-[11px] font-semibold text-[#172B43]">
                    <span>
                      {f.label}{' '}
                      {f.wajib && (
                        <span className="text-red-500 font-bold">*</span>
                      )}
                    </span>
                    <span className="text-[10px] text-[#64748B] font-mono bg-slate-100 px-1 py-0.5 rounded">
                      {f.tipe_input}
                    </span>
                  </label>

                  {/* Input Rendering based on type */}
                  {f.tipe_input === 'text' && (
                    <input
                      type="text"
                      className="w-full text-xs bg-[#F8FAFC] text-[#172B43] border border-[#C9D3DF] rounded px-3 py-1.5 outline-none"
                      placeholder={`Masukkan ${f.label.toLowerCase()}...`}
                      disabled
                    />
                  )}

                  {f.tipe_input === 'textarea' && (
                    <textarea
                      rows={2}
                      className="w-full text-xs bg-[#F8FAFC] text-[#172B43] border border-[#C9D3DF] rounded px-3 py-1.5 outline-none resize-none"
                      placeholder={`Uraikan ${f.label.toLowerCase()}...`}
                      disabled
                    />
                  )}

                  {f.tipe_input === 'number' && (
                    <input
                      type="number"
                      className="w-full text-xs bg-[#F8FAFC] text-[#172B43] border border-[#C9D3DF] rounded px-3 py-1.5 outline-none"
                      placeholder="0"
                      disabled
                    />
                  )}

                  {f.tipe_input === 'file' && (
                    <input
                      type="file"
                      className="w-full text-xs bg-[#F8FAFC] text-[#172B43] border border-[#C9D3DF] rounded px-3 py-1.5 outline-none"
                      disabled
                    />
                  )}

                  {f.tipe_input === 'select' && (
                    <select
                      className="w-full text-xs bg-[#F8FAFC] text-[#172B43] border border-[#C9D3DF] rounded px-3 py-1.5 outline-none"
                      disabled
                    >
                      <option value="">-- Pilih {f.label} --</option>
                      {(f.opsi || []).map((opt, idx) => (
                        <option key={idx} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {f.help_text && (
                    <span className="text-[10px] text-[#64748B] block">
                      {f.help_text}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        )}
      </div>

      {/* MODAL TAMBAH / EDIT FIELD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-[#C9D3DF] max-w-lg w-full flex flex-col overflow-hidden max-h-[90vh]">
            <div className="px-6 py-4 border-b border-[#C9D3DF] flex items-center justify-between bg-white">
              <h3 className="font-bold text-sm text-[#043975]">
                {isEditMode
                  ? 'Edit Konfigurasi Field'
                  : 'Tambah Konfigurasi Field Dinamis'}
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setIsModalOpen(false)}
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

            <form onSubmit={handleSaveField} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 overflow-y-auto space-y-4 text-xs">
                {/* Skema & Tipe Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Skema Proposal <span className="text-red-500">*</span>
                    </label>
                    <select
                      className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                      value={formScheme}
                      onChange={(e) =>
                        setFormScheme(e.target.value as JenisProposal)
                      }
                    >
                      <option value="penelitian">Penelitian (Riset)</option>
                      <option value="pengabdian">
                        Pengabdian Kepada Masyarakat
                      </option>
                      <option value="kkn">Kuliah Kerja Nyata (KKN)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Tipe Input <span className="text-red-500">*</span>
                    </label>
                    <select
                      className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as TipeInput)}
                    >
                      <option value="text">Teks Singkat (Input Text)</option>
                      <option value="textarea">Paragraf / Uraian (Textarea)</option>
                      <option value="select">Pilihan / Dropdown (Select)</option>
                      <option value="number">Angka / Nominal (Number)</option>
                      <option value="file">Unggah Berkas / Dokumen</option>
                    </select>
                  </div>
                </div>

                {/* Label Pertanyaan */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Label Pertanyaan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    placeholder="Contoh: Tingkat Kesiapan Teknologi (TKT)"
                    value={formLabel}
                    onChange={(e) => handleLabelChange(e.target.value)}
                    required
                  />
                  <span className="text-[10px] text-[#64748B] mt-0.5 block">
                    Judul field yang akan dibaca oleh dosen saat mengisi usulan.
                  </span>
                </div>

                {/* Kunci JSON & Urutan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Nama Kunci JSON (Field Name){' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6] font-mono"
                      placeholder="contoh: tingkat_tkt"
                      value={formKey}
                      onChange={(e) => setFormKey(e.target.value)}
                      required
                      pattern="^[a-z0-9_]+$"
                    />
                    <span className="text-[10px] text-[#64748B] mt-0.5 block">
                      Huruf kecil, angka, underscore (tanpa spasi).
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Urutan Tampil <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                      min={1}
                      max={99}
                      value={formOrder}
                      onChange={(e) =>
                        setFormOrder(parseInt(e.target.value, 10) || 1)
                      }
                      required
                    />
                  </div>
                </div>

                {/* Dropdown Options (Only when select) */}
                {formType === 'select' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Daftar Pilihan Dropdown <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                      placeholder={`Ketik satu pilihan per baris:\nTKT 1 - 3 (Riset Dasar)\nTKT 4 - 6 (Riset Terapan)`}
                      value={formOptionsText}
                      onChange={(e) => setFormOptionsText(e.target.value)}
                    />
                    <span className="text-[10px] text-[#64748B] mt-0.5 block">
                      Ketik satu pilihan per baris. Akan disimpan sebagai array JSON.
                    </span>
                  </div>
                )}

                {/* Bantuan Pengisian */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Keterangan / Bantuan Pengisian (Opsional)
                  </label>
                  <input
                    type="text"
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    placeholder="Contoh: Pilih skala TKT sesuai pedoman riset"
                    value={formHelp}
                    onChange={(e) => setFormHelp(e.target.value)}
                  />
                </div>

                {/* Required Checkbox */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="checkbox-required"
                    className="rounded text-[#043975] focus-visible:ring-2 focus-visible:ring-[#026AA7] cursor-pointer"
                    checked={formRequired}
                    onChange={(e) => setFormRequired(e.target.checked)}
                  />
                  <label
                    htmlFor="checkbox-required"
                    className="text-xs font-semibold text-[#172B43] cursor-pointer"
                  >
                    Wajib diisi oleh pengusul (Required field)
                  </label>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#C9D3DF] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#52647A] hover:bg-slate-200/60 rounded-md transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#043975] hover:bg-[#032B59] rounded-md shadow-xs transition-colors"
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
                  <span>Simpan Konfigurasi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {isDeleteModalOpen && fieldToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-[#C9D3DF] max-w-sm w-full p-6 space-y-4">
            <h3 className="font-bold text-sm text-red-600">
              Hapus Konfigurasi Field
            </h3>
            <p className="text-xs text-[#172B43] leading-relaxed">
              Apakah Anda yakin ingin menghapus field{' '}
              <strong>
                &quot;{fieldToDelete.label}&quot; ({fieldToDelete.field_name})
              </strong>
              ?
            </p>
            <p className="text-[11px] text-[#64748B]">
              Tindakan ini akan menghapus input ini dari formulir pengajuan proposal
              baru.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold text-[#52647A] hover:bg-slate-100 rounded-md transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors shadow-xs"
              >
                Ya, Hapus Field
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
