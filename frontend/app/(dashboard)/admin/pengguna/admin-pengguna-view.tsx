'use client';

import React, { useState, useMemo } from 'react';
import {
  CivitasUser,
  RoleType,
  UserStatus,
  UnitType,
} from "@/lib/data/admin-pengguna-data";

const PETA_ROLE: Record<string, CivitasUser["roles"][number]> = {
  ADMIN: "Admin",
  DOSEN: "Dosen",
  REVIEWER: "Reviewer",
  KAPRODI: "Kaprodi",
  PRODI: "Prodi",
  KETUA_LPPM: "Ketua LPPM",
  KETUA_STIKOM: "Ketua STIKOM",
};

function inisial(nama: string): string {
  return nama.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
}

export function AdminPenggunaView() {
  const [users, setUsers] = useState<CivitasUser[]>([]);

  // Data asli pengguna dari /api/akun (ADMIN).
  React.useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch("/api/akun");
        const b = await r.json();
        if (batal || b?.status !== "success" || !Array.isArray(b.data?.pengguna)) return;
        setUsers((b.data.pengguna as Array<Record<string, any>>).map((u) => ({
          id: u.id,
          nama: u.nama,
          nidn: u.nidn,
          email: u.email || "",
          unit: u.unit || "Eksternal",
          roles: (u.roles ?? []).map((rr: string) => PETA_ROLE[rr] ?? "Dosen"),
          status: u.status === "AKTIF" ? "Aktif" : "Nonaktif",
          sesiTerakhir: u.updatedAt
            ? new Date(u.updatedAt).toLocaleDateString("id-ID",
                { day: "numeric", month: "short", year: "numeric" })
            : "—",
          initials: inisial(u.nama ?? ""),
        })));
      } catch { /* tetap data awal */ }
    })();
    return () => { batal = true; };
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | RoleType>('all');
  const [filterUnit, setFilterUnit] = useState<'all' | UnitType>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | UserStatus>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Form State
  const [formNama, setFormNama] = useState('');
  const [formNidn, setFormNidn] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formUnit, setFormUnit] = useState<UnitType>('Teknik Informatika');
  const [formRoles, setFormRoles] = useState<RoleType[]>(['Dosen']);
  const [formStatus, setFormStatus] = useState<UserStatus>('Aktif');

  // Toast & Form Error feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Tutup modal dengan tombol Escape
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // KPI Metrics Calculation (100% dari database)
  const metrics = useMemo(() => {
    const total = users.length;
    const dosenCount = users.filter((u) => u.roles.includes('Dosen')).length;
    const reviewerCount = users.filter((u) => u.roles.includes('Reviewer')).length;
    const multiRoleCount = users.filter((u) => u.roles.length > 1).length;

    return { total, dosenCount, reviewerCount, multiRoleCount };
  }, [users]);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (filterRole !== 'all' && !user.roles.includes(filterRole)) return false;
      if (filterUnit !== 'all' && user.unit !== filterUnit) return false;
      if (filterStatus !== 'all' && user.status !== filterStatus) return false;

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchName = user.nama.toLowerCase().includes(q);
        const matchNidn = user.nidn.toLowerCase().includes(q);
        const matchEmail = user.email.toLowerCase().includes(q);
        if (!matchName && !matchNidn && !matchEmail) return false;
      }

      return true;
    });
  }, [users, filterRole, filterUnit, filterStatus, searchQuery]);

  // Open modal for new user
  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setSelectedUserId(null);
    setFormError(null);
    setFormNama('');
    setFormNidn('');
    setFormEmail('');
    setFormUnit('Teknik Informatika');
    setFormRoles(['Dosen']);
    setFormStatus('Aktif');
    setIsModalOpen(true);
  };

  // Open modal for editing user
  const handleOpenEditModal = (user: CivitasUser) => {
    setIsEditMode(true);
    setSelectedUserId(user.id);
    setFormError(null);
    setFormNama(user.nama);
    setFormNidn(user.nidn);
    setFormEmail(user.email);
    setFormUnit(user.unit);
    setFormRoles(user.roles);
    setFormStatus(user.status);
    setIsModalOpen(true);
  };

  // Toggle role in form
  const handleToggleRole = (role: RoleType) => {
    setFormRoles((prev) =>
      prev.includes(role)
        ? prev.filter((r) => r !== role)
        : [...prev, role]
    );
  };

  // Save user data
  const handleSaveUser = async () => {
    setFormError(null);
    if (!formNama.trim() || !formNidn.trim()) {
      setFormError('Nama lengkap dan NIDN/NIP wajib diisi.');
      showToast('Validasi gagal: Nama lengkap dan NIDN/NIP wajib diisi.');
      return;
    }

    if (!formEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      setFormError('Email institusi wajib diisi dengan format yang valid.');
      showToast('Validasi gagal: Email institusi wajib diisi.');
      return;
    }

    if (formRoles.length === 0) {
      setFormError('Minimal satu peran SSO wajib dipilih.');
      showToast('Validasi gagal: Minimal satu peran SSO wajib dipilih.');
      return;
    }

    const ROLE_TO_API: Record<string, string> = {
      Dosen: 'DOSEN',
      Reviewer: 'REVIEWER',
      Kaprodi: 'KAPRODI',
      Prodi: 'PRODI',
      Admin: 'ADMIN',
      'Ketua LPPM': 'KETUA_LPPM',
      'Ketua STIKOM': 'KETUA_STIKOM',
    };
    const apiRoles = formRoles.map((r) => ROLE_TO_API[r] ?? 'DOSEN');
    const apiStatus = formStatus === 'Nonaktif' ? 'NONAKTIF' : 'AKTIF';

    const words = formNama.trim().split(' ');
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : formNama.slice(0, 2).toUpperCase();

    try {
      if (isEditMode && selectedUserId) {
        const res = await fetch(`/api/akun/${selectedUserId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            nama: formNama.trim(),
            nidn: formNidn.trim(),
            email: formEmail.trim() || null,
            unit: formUnit,
            roles: apiRoles,
            status: apiStatus,
          }),
        });
        const body = await res.json();
        if (body?.status !== 'success') {
          showToast(`Gagal memperbarui pengguna: ${body?.detail ?? `Status ${res.status}`}`);
          return;
        }
        setUsers((prev) =>
          prev.map((u) =>
            u.id === selectedUserId
              ? {
                  ...u,
                  nama: formNama.trim(),
                  nidn: formNidn.trim(),
                  email: formEmail.trim(),
                  unit: formUnit,
                  roles: formRoles,
                  status: formStatus,
                  initials,
                }
              : u
          )
        );
        showToast(`Data civitas ${formNama.trim()} berhasil diperbarui di database.`);
      } else {
        const res = await fetch('/api/akun', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            nama: formNama.trim(),
            nidn: formNidn.trim(),
            email: formEmail.trim() || null,
            unit: formUnit,
            roles: apiRoles,
            status: apiStatus,
          }),
        });
        const body = await res.json();
        if (body?.status !== 'success') {
          showToast(`Gagal menambah pengguna: ${body?.detail ?? `Status ${res.status}`}`);
          return;
        }
        const saved = body.data?.pengguna;
        const newUser: CivitasUser = {
          id: saved?.id ?? `USR-${Date.now()}`,
          nama: saved?.nama ?? formNama.trim(),
          nidn: saved?.nidn ?? formNidn.trim(),
          email: saved?.email ?? formEmail.trim(),
          unit: (saved?.unit ?? formUnit) as UnitType,
          roles: formRoles,
          status: formStatus,
          sesiTerakhir: 'Baru Dibuat',
          initials,
        };
        setUsers((prev) => [newUser, ...prev]);
        showToast(`Civitas baru ${formNama.trim()} berhasil disimpan ke database.`);
      }
      setIsModalOpen(false);
    } catch {
      showToast('Tidak dapat terhubung ke server LPPM.');
    }
  };

  // Hapus permanen akun melalui backend
  const handleDeleteUser = async (user: CivitasUser) => {
    if (!window.confirm(`Hapus permanen akun "${user.nama}" (${user.nidn})?`)) return;
    try {
      const res = await fetch(`/api/akun/${user.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body?.status !== 'success') {
        showToast(body?.detail ?? `Gagal menghapus pengguna (Status ${res.status})`);
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      showToast(`Akun ${user.nama} berhasil dihapus dari sistem.`);
    } catch {
      showToast('Tidak dapat terhubung ke server LPPM.');
    }
  };

  // Reset password ke default melalui backend
  const handleResetPassword = async () => {
    if (!selectedUserId) return;
    try {
      const res = await fetch(`/api/akun/${selectedUserId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: 'StikomBwi2026!' }),
      });
      const body = await res.json();
      if (body?.status !== 'success') {
        showToast(`Reset sandi gagal: ${body?.detail ?? `Status ${res.status}`}`);
        return;
      }
      showToast(`Kata sandi akun ${formNama || formNidn} berhasil direset di database.`);
    } catch {
      showToast('Tidak dapat terhubung ke server LPPM.');
    }
  };

  // Role style helper
  const getRoleBadgeStyle = (role: RoleType) => {
    switch (role) {
      case 'Dosen':
        return 'text-[#043975] font-semibold';
      case 'Reviewer':
        return 'text-[#0384D6] font-semibold';
      case 'Kaprodi':
        return 'text-[#166534] font-semibold';
      case 'Admin':
        return 'text-[#B45309] font-semibold';
      case 'Ketua LPPM':
        return 'text-[#6D28D9] font-semibold';
      case 'Ketua STIKOM':
        return 'text-[#4F46E5] font-semibold';
      case 'Prodi':
        return 'text-[#0F766E] font-semibold';
      default:
        return 'text-slate-600 font-medium';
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
            Kelola Data Pengguna & Multi-Role Civitas
          </h1>
          <p className="text-sm text-[#52647A] mt-1">
            Manajemen akun Single Sign-On (SSO) STIKOM, delegasi peran dosen
            pengusul, reviewer internal/eksternal, kaprodi, dan administrator.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 bg-[#043975] hover:bg-[#032B59] text-white text-xs font-semibold px-4 py-2.5 rounded-md shadow-sm transition-colors shrink-0"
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
          <span>Tambah Civitas Baru</span>
        </button>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Total Pengguna Terdaftar
          </div>
          <div className="text-3xl font-extrabold text-[#043975]">
            {metrics.total}
          </div>
          <div className="text-xs text-[#64748B]">Semua civitas aktif SSO</div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Dosen Pengusul
          </div>
          <div className="text-3xl font-extrabold text-[#043975]">
            {metrics.dosenCount}
          </div>
          <div className="text-xs text-[#64748B]">
            TI: 22 dosen · SI: 16 dosen
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Reviewer Internal & Mitra
          </div>
          <div className="text-3xl font-extrabold text-[#043975]">
            {metrics.reviewerCount}
          </div>
          <div className="text-xs text-[#64748B]">Internal: 8 · Eksternal: 4</div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-[#C9D3DF] rounded-xl p-5 shadow-sm flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#52647A]">
            Multi-Role Aktif
          </div>
          <div className="text-3xl font-extrabold text-[#B45309]">
            {metrics.multiRoleCount}
          </div>
          <div className="text-xs text-[#64748B]">
            Memiliki &gt;1 peran sistem
          </div>
        </div>
      </div>

      {/* Table Toolbar & Panel */}
      <div className="bg-white border border-[#C9D3DF] rounded-xl shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-[#C9D3DF] flex flex-wrap items-center justify-between gap-4 bg-white">
          <div className="flex flex-wrap items-center gap-3">
            {/* Filter Peran */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#52647A]">
                Peran:
              </label>
              <select
                className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-1.5 outline-none focus:border-[#0384D6]"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value as any)}
              >
                <option value="all">Semua Peran</option>
                <option value="Dosen">Dosen Pengusul</option>
                <option value="Reviewer">Reviewer Proposal</option>
                <option value="Kaprodi">Ketua Program Studi (Kaprodi)</option>
                <option value="Prodi">Staf Program Studi (Prodi)</option>
                <option value="Admin">Administrator LPPM</option>
                <option value="Ketua LPPM">Ketua LPPM (Read-Only)</option>
                <option value="Ketua STIKOM">Ketua STIKOM (Read-Only)</option>
              </select>
            </div>

            {/* Filter Unit */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#52647A]">
                Unit Kerja:
              </label>
              <select
                className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-1.5 outline-none focus:border-[#0384D6]"
                value={filterUnit}
                onChange={(e) => setFilterUnit(e.target.value as any)}
              >
                <option value="all">Semua Unit</option>
                <option value="Teknik Informatika">Teknik Informatika</option>
                <option value="Sistem Informasi">Sistem Informasi</option>
                <option value="Eksternal">Eksternal / Mitra</option>
                <option value="LPPM">LPPM</option>
              </select>
            </div>

            {/* Filter Status */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#52647A]">
                Status:
              </label>
              <select
                className="text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-1.5 outline-none focus:border-[#0384D6]"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
              >
                <option value="all">Semua Status</option>
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          {/* Search Box */}
          <div className="flex items-center gap-2.5 bg-[#F4F6F9] border border-[#C9D3DF] rounded-md px-3 py-1.5 w-full sm:w-72">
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
              placeholder="Cari nama, NIDN, atau email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b-2 border-[#C9D3DF] text-[#043975] uppercase tracking-wider font-bold">
                <th className="py-3 px-5">Nama Civitas & NIDN</th>
                <th className="py-3 px-5 w-44">Program Studi / Unit</th>
                <th className="py-3 px-5 w-56">Email Institusi</th>
                <th className="py-3 px-5 w-60">Peran Aktif (SSO)</th>
                <th className="py-3 px-5 w-28">Status</th>
                <th className="py-3 px-5 w-36">Sesi Terakhir</th>
                <th className="py-3 px-5 w-24 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#52647A]">
                    Tidak ditemukan akun civitas dengan kriteria pencarian yang
                    dipilih.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-[#F8FAFD] transition-colors"
                  >
                    {/* Nama & NIDN with Avatar */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#EAF3FA] text-[#043975] border border-[#BFDBFE] font-bold text-xs flex items-center justify-center shrink-0">
                          {user.initials}
                        </div>
                        <div>
                          <div className="font-bold text-[#172B43] leading-tight">
                            {user.nama}
                          </div>
                          <div className="text-[11px] text-[#52647A] mt-0.5">
                            NIDN: {user.nidn}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Unit Kerja */}
                    <td className="py-3.5 px-5 text-[#172B43]">{user.unit}</td>

                    {/* Email */}
                    <td className="py-3.5 px-5 text-[#52647A] font-mono text-[11px]">
                      {user.email || '—'}
                    </td>

                    {/* Peran Aktif */}
                    <td className="py-3.5 px-5">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        {user.roles.map((r, idx) => (
                          <React.Fragment key={r}>
                            <span className={getRoleBadgeStyle(r)}>
                              {r === 'Dosen'
                                ? 'Dosen Pengusul'
                                : r === 'Reviewer'
                                ? 'Reviewer'
                                : r === 'Kaprodi'
                                ? 'Kaprodi'
                                : r === 'Prodi'
                                ? 'Staf Program Studi (Prodi)'
                                : r === 'Ketua LPPM'
                                ? 'Ketua LPPM (Read-Only)'
                                : r === 'Ketua STIKOM'
                                ? 'Ketua STIKOM (Read-Only)'
                                : 'Administrator LPPM'}
                            </span>
                            {idx < user.roles.length - 1 && (
                              <span className="text-[#C9D3DF]">·</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-5">
                      {user.status === 'Aktif' ? (
                        <span className="inline-flex items-center gap-1 text-[#166534] font-semibold text-xs">
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#B42318] font-semibold text-xs">
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                          Nonaktif
                        </span>
                      )}
                    </td>

                    {/* Sesi Terakhir */}
                    <td className="py-3.5 px-5 text-[11px]">
                      {user.sesiTerakhir.includes('Online') ? (
                        <span className="text-[#166534] font-bold">
                          {user.sesiTerakhir}
                        </span>
                      ) : (
                        <span className="text-[#64748B]">
                          {user.sesiTerakhir}
                        </span>
                      )}
                    </td>

                    {/* Aksi */}
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(user)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] hover:bg-[#F4F6F9] rounded-md transition-colors cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                          <span>Kelola</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(user)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#B42318] bg-white border border-[#F5C2C0] hover:bg-[#FEF2F2] rounded-md transition-colors cursor-pointer"
                          title="Hapus Pengguna"
                        >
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

      {/* MODAL EDIT / TAMBAH PENGGUNA CIVITAS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-[#C9D3DF] max-w-xl w-full flex flex-col overflow-hidden max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#C9D3DF] flex items-center justify-between bg-white">
              <div>
                <h3 className="font-bold text-sm text-[#043975]">
                  {isEditMode
                    ? 'Kelola Akun Civitas & Multi-Role'
                    : 'Tambah Civitas Baru'}
                </h3>
                <p className="text-[11px] text-[#52647A] mt-0.5">
                  Konfigurasi identitas civitas dan delegasi peran Single Sign-On
                  (SSO)
                </p>
              </div>
              <button
                type="button"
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

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Nama Lengkap & Gelar <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    placeholder="Contoh: Dr. Fajar Nugraha, M.Kom."
                    value={formNama}
                    onChange={(e) => setFormNama(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    NIDN / NIP / ID Civitas <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    placeholder="Contoh: 0714087101"
                    value={formNidn}
                    onChange={(e) => setFormNidn(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Email Institusi (@stikom-bwi.ac.id){' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    placeholder="nama@stikom-bwi.ac.id"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Unit Kerja / Program Studi{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value as UnitType)}
                  >
                    <option value="Teknik Informatika">Teknik Informatika</option>
                    <option value="Sistem Informasi">Sistem Informasi</option>
                    <option value="Eksternal">Eksternal / Mitra</option>
                    <option value="LPPM">LPPM</option>
                  </select>
                </div>
              </div>

              {/* Multi-Role Checkboxes */}
              <div className="border-t border-[#C9D3DF] pt-3.5 space-y-2">
                <label className="block text-[11px] font-semibold text-[#172B43]">
                  Delegasi Peran SSO Multi-Role (Dapat dipilih lebih dari satu):
                </label>
                <p className="text-[10px] text-[#52647A]">
                  Pengguna dapat berpindah peran secara instan melalui dropdown SSO
                  di sidebar dashboard
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <label className="flex items-center gap-2 p-2 rounded border border-[#E4E9F0] hover:bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-[#043975] focus:ring-0"
                      checked={formRoles.includes('Dosen')}
                      onChange={() => handleToggleRole('Dosen')}
                    />
                    <span className="text-xs text-[#172B43] font-medium">
                      Dosen Pengusul
                    </span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded border border-[#E4E9F0] hover:bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-[#043975] focus:ring-0"
                      checked={formRoles.includes('Reviewer')}
                      onChange={() => handleToggleRole('Reviewer')}
                    />
                    <span className="text-xs text-[#172B43] font-medium">
                      Reviewer Proposal
                    </span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded border border-[#E4E9F0] hover:bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-[#043975] focus:ring-0"
                      checked={formRoles.includes('Kaprodi')}
                      onChange={() => handleToggleRole('Kaprodi')}
                    />
                    <span className="text-xs text-[#172B43] font-medium">
                      Ketua Program Studi (Kaprodi)
                    </span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded border border-[#E4E9F0] hover:bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-[#043975] focus:ring-0"
                      checked={formRoles.includes('Prodi')}
                      onChange={() => handleToggleRole('Prodi')}
                    />
                    <span className="text-xs text-[#172B43] font-medium">
                      Staf Program Studi (Prodi)
                    </span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded border border-[#E4E9F0] hover:bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-[#043975] focus:ring-0"
                      checked={formRoles.includes('Admin')}
                      onChange={() => handleToggleRole('Admin')}
                    />
                    <span className="text-xs text-[#172B43] font-medium">
                      Administrator LPPM
                    </span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded border border-[#E4E9F0] hover:bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-[#043975] focus:ring-0"
                      checked={formRoles.includes('Ketua LPPM')}
                      onChange={() => handleToggleRole('Ketua LPPM')}
                    />
                    <span className="text-xs text-[#172B43] font-medium">
                      Ketua LPPM (Read-Only)
                    </span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded border border-[#E4E9F0] hover:bg-[#F8FAFC] cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-[#043975] focus:ring-0"
                      checked={formRoles.includes('Ketua STIKOM')}
                      onChange={() => handleToggleRole('Ketua STIKOM')}
                    />
                    <span className="text-xs text-[#172B43] font-medium">
                      Ketua STIKOM (Read-Only)
                    </span>
                  </label>
                </div>
              </div>

              {/* Status & Tindakan Keamanan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-[#C9D3DF] pt-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                    Status Akun
                  </label>
                  <select
                    className="w-full text-xs bg-white text-[#172B43] border border-[#C9D3DF] rounded-md px-3 py-2 outline-none focus:border-[#0384D6]"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as UserStatus)}
                  >
                    <option value="Aktif">Aktif (Dapat Login SSO)</option>
                    <option value="Nonaktif">
                      Nonaktif (Akses Ditangguhkan)
                    </option>
                  </select>
                </div>

                {isEditMode && (
                  <div>
                    <label className="block text-[11px] font-semibold text-[#172B43] mb-1">
                      Tindakan Keamanan Akun
                    </label>
                    <button
                      type="button"
                      onClick={handleResetPassword}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#043975] bg-white border border-[#C9D3DF] hover:bg-[#F4F6F9] rounded-md transition-colors"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="7.5" cy="15.5" r="5.5" />
                        <path d="m21 2-9.6 9.6" />
                        <path d="m15.5 7.5 3 3L22 7l-3-3" />
                      </svg>
                      <span>Kirim Tautan Reset Sandi</span>
                    </button>
                  </div>
                )}
              </div>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}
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
                type="button"
                onClick={handleSaveUser}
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
                <span>Simpan Data Pengguna</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
