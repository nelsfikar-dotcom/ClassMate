'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchApi } from '../../lib/api';

export type SemesterItem = {
  id: string;
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: string;
  gradePolicyId: string | null;
  createdAt: string;
  updatedAt: string;
};

type FormState = {
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: '',
  year: '',
  startDate: '',
  endDate: '',
  isActive: false,
};

const fieldClass =
  'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

function toDateInput(iso: string): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

type SemesterManagerProps = {
  role: string;
};

export function SemesterManager({ role }: SemesterManagerProps) {
  const isAdmin = role.toUpperCase() === 'ADMIN';

  const [activeSemester, setActiveSemester] = useState<SemesterItem | null>(null);
  const [semesters, setSemesters] = useState<SemesterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'AKTIF' | 'ARSIP'>('ALL');
  const [notice, setNotice] = useState<{ type: 'info' | 'error' | 'success'; text: string } | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SemesterItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Confirm dialog state
  const [confirmAction, setConfirmAction] = useState<{
    type: 'activate' | 'delete';
    semester: SemesterItem;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const active = await fetchApi<SemesterItem | null>('/api/semesters/active');
      setActiveSemester(active);

      if (isAdmin) {
        const list = await fetchApi<SemesterItem[]>('/api/semesters?limit=100');
        setSemesters(list);
      }
    } catch (error) {
      setNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal memuat data semester.',
      });
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!role) return;
    void loadData();
  }, [role, loadData]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(semester: SemesterItem) {
    setEditing(semester);
    setForm({
      name: semester.name,
      year: semester.year,
      startDate: toDateInput(semester.startDate),
      endDate: toDateInput(semester.endDate),
      isActive: semester.isActive,
    });
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditing(null);
    setFormError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!/^\d{4}\/\d{4}$/.test(form.year.trim())) {
      setFormError('Format tahun akademik harus YYYY/YYYY (contoh: 2026/2027).');
      return;
    }
    if (!form.startDate || !form.endDate) {
      setFormError('Tanggal mulai dan tanggal selesai wajib diisi.');
      return;
    }
    if (form.startDate >= form.endDate) {
      setFormError('Tanggal mulai harus lebih awal daripada tanggal selesai.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      year: form.year.trim(),
      startDate: new Date(`${form.startDate}T00:00:00.000Z`).toISOString(),
      endDate: new Date(`${form.endDate}T23:59:59.000Z`).toISOString(),
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editing) {
        await fetchApi<SemesterItem>(`/api/semesters/${editing.id}`, 'PUT', payload);
        setNotice({ type: 'success', text: `Semester "${payload.name}" berhasil diperbarui.` });
      } else {
        await fetchApi<SemesterItem>('/api/semesters', 'POST', payload);
        setNotice({ type: 'success', text: `Semester "${payload.name}" berhasil ditambahkan.` });
      }
      setModalOpen(false);
      setEditing(null);
      await loadData();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Gagal menyimpan semester.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirm() {
    if (!confirmAction) return;
    const { type, semester } = confirmAction;
    setBusyId(semester.id);
    setNotice(null);
    try {
      if (type === 'activate') {
        await fetchApi<SemesterItem>(`/api/semesters/${semester.id}/activate`, 'POST', {});
        setNotice({ type: 'success', text: `Semester "${semester.name}" sekarang aktif.` });
      } else {
        await fetchApi<null>(`/api/semesters/${semester.id}`, 'DELETE');
        setNotice({ type: 'success', text: `Semester "${semester.name}" berhasil dihapus.` });
      }
      setConfirmAction(null);
      await loadData();
    } catch (error) {
      setNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Operasi semester gagal.',
      });
      setConfirmAction(null);
    } finally {
      setBusyId(null);
    }
  }

  const filteredSemesters = semesters.filter((s) => {
    if (statusFilter === 'AKTIF') return s.isActive;
    if (statusFilter === 'ARSIP') return !s.isActive;
    return true;
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Manajemen Semester</h2>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? 'Kelola daftar semester akademik dan tentukan semester yang sedang aktif.'
              : 'Informasi semester akademik yang sedang aktif saat ini.'}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            + Tambah Semester
          </button>
        )}
      </div>

      {/* Active Semester Highlight */}
      <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
          Semester Aktif Saat Ini
        </p>
        {loading ? (
          <p className="mt-1 text-sm text-slate-600">Memuat informasi semester…</p>
        ) : activeSemester ? (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-base font-bold text-slate-900">{activeSemester.name}</p>
              <p className="text-xs text-slate-600">
                Tahun akademik {activeSemester.year} &middot; {formatDate(activeSemester.startDate)} –{' '}
                {formatDate(activeSemester.endDate)}
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              AKTIF
            </span>
          </div>
        ) : (
          <p className="mt-1 text-sm text-slate-600">
            Belum ada semester aktif. {isAdmin ? 'Pilih salah satu semester untuk diaktifkan.' : 'Hubungi admin untuk mengaktifkan semester.'}
          </p>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className={`mt-4 rounded-lg border px-3.5 py-2.5 text-sm ${
            notice.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : notice.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-slate-50 text-slate-700'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Admin Table */}
      {isAdmin && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'AKTIF', 'ARSIP'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'ALL' ? `Semua (${semesters.length})` : tab === 'AKTIF' ? 'Aktif' : 'Arsip'}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-500">Memuat daftar semester…</p>
          ) : filteredSemesters.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <p className="text-sm font-medium text-slate-700">Belum ada data semester.</p>
              <p className="mt-1 text-xs text-slate-500">
                Tambahkan semester akademik baru untuk mulai mengatur kelas.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Semester</th>
                    <th className="px-4 py-3">Tahun</th>
                    <th className="px-4 py-3">Periode</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredSemesters.map((semester) => (
                    <tr key={semester.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-900">{semester.name}</td>
                      <td className="px-4 py-3 text-slate-600">{semester.year}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(semester.startDate)} – {formatDate(semester.endDate)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            semester.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {semester.isActive ? 'AKTIF' : 'ARSIP'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          {!semester.isActive && (
                            <button
                              type="button"
                              disabled={busyId === semester.id}
                              onClick={() => setConfirmAction({ type: 'activate', semester })}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              Aktifkan
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === semester.id}
                            onClick={() => openEdit(semester)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyId === semester.id || semester.isActive}
                            title={semester.isActive ? 'Semester aktif tidak dapat dihapus' : 'Hapus semester'}
                            onClick={() => setConfirmAction({ type: 'delete', semester })}
                            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!isAdmin && !loading && (
        <p className="mt-4 text-xs text-slate-500">
          Perubahan dan aktivasi semester hanya dapat dilakukan oleh akun Admin.
        </p>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="semester-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 id="semester-modal-title" className="text-lg font-bold text-slate-900">
              {editing ? 'Edit Semester' : 'Tambah Semester'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Isi detail periode semester akademik. Tipe Ganjil/Genap terdeteksi otomatis dari nama semester.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Nama semester
                <input
                  className={fieldClass}
                  required
                  placeholder="Contoh: Semester Ganjil 2026/2027"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Tahun akademik
                <input
                  className={fieldClass}
                  required
                  placeholder="2026/2027"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  Tanggal mulai
                  <input
                    className={fieldClass}
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Tanggal selesai
                  <input
                    className={fieldClass}
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-700 focus:ring-indigo-500"
                />
                Jadikan semester aktif (mengarsipkan semester aktif sebelumnya)
              </label>

              {formError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeModal}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
                >
                  {saving ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Tambah semester'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Activate / Delete Dialog */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              {confirmAction.type === 'activate' ? 'Aktifkan Semester?' : 'Hapus Semester?'}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {confirmAction.type === 'activate'
                ? `Semester "${confirmAction.semester.name}" akan menjadi semester aktif dan semester aktif sebelumnya akan diarsipkan.`
                : `Semester "${confirmAction.semester.name}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => setConfirmAction(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busyId !== null}
                onClick={handleConfirm}
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                  confirmAction.type === 'activate'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {busyId !== null
                  ? 'Memproses…'
                  : confirmAction.type === 'activate'
                    ? 'Ya, aktifkan'
                    : 'Ya, hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
