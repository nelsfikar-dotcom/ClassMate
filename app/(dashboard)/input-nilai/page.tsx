'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PageContainer } from '../../../src/components/layout/PageContainer';
import { fetchApi } from '../../../src/lib/api';

type ClassItem = { id: string; code: string; name: string; status: string; mataKuliahId: string; mataKuliah: { id: string; code: string; name: string }; studentCount: number };
type MeetingInfo = { number: number; date: string | null; topic: string | null; status: 'TERJADWAL' | 'SELESAI' | 'DIBATALKAN' };
type Grade = { id: string; score: number | null; feedback: string; meeting: number; component: string; audit: { id: string; oldScore: number | null; newScore: number | null; changedAt: string; changedByName: string; reason: string | null }[] };
type StudentRow = { studentId: string; nim: string; name: string; grades: Grade[]; score: number | null; feedback: string; previous: Grade | null };
const components = ['Tugas', 'Praktik', 'Kuis', 'UTS', 'UAS', 'Proyek'];
const selectClass = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

function InputNilaiContent() {
  const searchParams = useSearchParams();
  const initialClassId = searchParams.get('classId') ?? '';
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [classId, setClassId] = useState('');
  const [meeting, setMeeting] = useState(1);
  const [component, setComponent] = useState(components[0]);
  const [rows, setRows] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [reason, setReason] = useState('');
  const [range, setRange] = useState({ min: 0, max: 100 });
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingTopic, setMeetingTopic] = useState('');
  const [meetingStatus, setMeetingStatus] = useState<MeetingInfo['status']>('TERJADWAL');

  useEffect(() => {
    fetchApi<ClassItem[]>('/api/classes').then((items) => {
      const active = items.filter((item) => item.status === 'AKADEMIK');
      setClasses(active);
      const preferred = active.find((item) => item.id === initialClassId);
      setClassId(preferred?.id ?? active[0]?.id ?? '');
    }).catch((error) => setMessage(error instanceof Error ? error.message : 'Kelas gagal dimuat.')).finally(() => setLoading(false));
    fetchApi<{ gradeRange: { min: number; max: number } }>('/api/profile').then((profile) => setRange(profile.gradeRange)).catch(() => undefined);
  }, [initialClassId]);

  const selectedClass = classes.find((item) => item.id === classId);
  const loadGrades = useCallback(async () => {
    if (!classId) { setRows([]); setLoading(false); return; }
    setLoading(true);
    setMessage('');
    try {
      const data = await fetchApi<{ studentId: string; nim: string; name: string; grades: Grade[] }[]>(`/api/nilai?classId=${encodeURIComponent(classId)}&meeting=${meeting}&component=${encodeURIComponent(component)}`);
      setRows(data.map((item) => {
        const previous = item.grades.find((grade) => grade.meeting === meeting && grade.component === component) ?? null;
        return { ...item, previous, score: previous?.score ?? null, feedback: previous?.feedback ?? '' };
      }));
      setDirty(false);
      setReason('');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Nilai gagal dimuat.'); }
    finally { setLoading(false); }
  }, [classId, meeting, component]);

  useEffect(() => { void loadGrades(); }, [loadGrades]);

  useEffect(() => {
    if (!classId) return;
    fetchApi<MeetingInfo[]>(`/api/pertemuan?classId=${encodeURIComponent(classId)}`).then((items) => {
      const selected = items.find((item) => item.number === meeting);
      setMeetingDate(selected?.date ? selected.date.slice(0, 10) : '');
      setMeetingTopic(selected?.topic ?? '');
      setMeetingStatus(selected?.status ?? 'TERJADWAL');
    }).catch(() => undefined);
  }, [classId, meeting]);

  const visible = useMemo(() => rows.filter((row) => `${row.nim} ${row.name}`.toLowerCase().includes(search.toLowerCase())), [rows, search]);
  const gradedCount = rows.filter((row) => row.score !== null).length;

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  function confirmDiscardChanges() {
    if (!dirty) return true;
    return window.confirm('Ada perubahan nilai yang belum disimpan. Yakin ingin mengganti pilihan dan membuang perubahan tersebut?');
  }

  function update(studentId: string, patch: Partial<StudentRow>) {
    setRows((current) => current.map((row) => row.studentId === studentId ? { ...row, ...patch } : row));
    setDirty(true);
    setMessage('');
  }

  async function save() {
    const invalid = rows.find((row) => row.score !== null && (!Number.isFinite(row.score) || row.score < range.min || row.score > range.max));
    if (invalid) { setMessage(`Nilai ${invalid.name} harus berada di antara ${range.min} dan ${range.max}.`); return; }
    if (!classId) return;
    setSaving(true);
    try {
      await fetchApi('/api/nilai', 'POST', {
        classId, meeting, component,
        rows: rows.map((row) => ({ studentId: row.studentId, score: row.score, feedback: row.feedback, reason: reason.trim() || undefined })),
      });
      setDirty(false);
      setReason('');
      setMessage('Nilai berhasil disimpan. Riwayat perubahan tercatat.');
      await loadGrades();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Nilai gagal disimpan.'); }
    finally { setSaving(false); }
  }

  async function saveMeetingDetails() {
    if (!classId) return;
    try {
      await fetchApi('/api/pertemuan', 'POST', { classId, number: meeting, date: meetingDate || null, topic: meetingTopic, status: meetingStatus });
      setMessage(`Detail Pertemuan ${meeting} berhasil disimpan.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Detail pertemuan gagal disimpan.'); }
  }

  return <PageContainer><main className="space-y-6">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-1 text-sm font-medium text-indigo-700">Penilaian / Input Nilai</p><h1 className="text-3xl font-bold tracking-tight text-slate-900">Input nilai</h1><p className="mt-2 text-sm text-slate-600">Masukkan nilai dan feedback mahasiswa untuk satu komponen penilaian.</p></div></header>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <label className="text-xs font-semibold text-slate-600">Kelas<select className={`${selectClass} mt-1.5`} value={classId} onChange={(event) => { if (!confirmDiscardChanges()) return; setClassId(event.target.value); setDirty(false); }}><option value="">Pilih kelas</option>{classes.map((row) => <option key={row.id} value={row.id}>{row.code}</option>)}</select></label>
      <label className="text-xs font-semibold text-slate-600">Mata kuliah<input className={`${selectClass} mt-1.5 bg-slate-50`} readOnly value={selectedClass?.mataKuliah?.name ?? ''} placeholder="Pilih kelas terlebih dahulu" /></label>
      <label className="text-xs font-semibold text-slate-600">Pertemuan<select className={`${selectClass} mt-1.5`} value={meeting} onChange={(event) => { if (!confirmDiscardChanges()) return; setMeeting(Number(event.target.value)); setDirty(false); }}>{Array.from({ length: 16 }, (_, index) => index + 1).map((number) => <option key={number} value={number}>Pertemuan {number}</option>)}</select></label>
      <label className="text-xs font-semibold text-slate-600">Komponen<select className={`${selectClass} mt-1.5`} value={component} onChange={(event) => { if (!confirmDiscardChanges()) return; setComponent(event.target.value); setDirty(false); }}>{components.map((item) => <option key={item}>{item}</option>)}</select></label>
    </div></section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="mb-4"><h2 className="font-semibold text-slate-900">Detail pertemuan</h2><p className="mt-1 text-xs text-slate-500">Tanggal, topik, dan status tersimpan untuk kelas yang dipilih.</p></div><div className="grid gap-3 sm:grid-cols-[1fr_2fr_1fr_auto] sm:items-end"><label className="text-xs font-semibold text-slate-600">Tanggal<input className={`${selectClass} mt-1.5`} type="date" value={meetingDate} onChange={(event) => setMeetingDate(event.target.value)} /></label><label className="text-xs font-semibold text-slate-600">Topik<input className={`${selectClass} mt-1.5`} placeholder="Materi pertemuan (opsional)" value={meetingTopic} onChange={(event) => setMeetingTopic(event.target.value)} /></label><label className="text-xs font-semibold text-slate-600">Status<select className={`${selectClass} mt-1.5`} value={meetingStatus} onChange={(event) => setMeetingStatus(event.target.value as MeetingInfo['status'])}><option value="TERJADWAL">Terjadwal</option><option value="SELESAI">Selesai</option><option value="DIBATALKAN">Dibatalkan</option></select></label><button type="button" disabled={!classId} onClick={() => void saveMeetingDetails()} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Simpan detail</button></div></section>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between"><div><h2 className="font-semibold text-slate-900">{selectedClass?.code ?? 'Pilih kelas'} <span className="px-1 text-slate-400">/</span> {selectedClass?.mataKuliah?.name ?? 'Mata kuliah'} <span className="px-1 text-slate-400">/</span> Pertemuan {meeting} <span className="px-1 text-slate-400">/</span> {component}</h2><p className="mt-1 text-sm text-slate-500">{rows.length} mahasiswa · {gradedCount} sudah dinilai · rentang {range.min}–{range.max}</p></div><label className="relative w-full md:max-w-xs"><span className="sr-only">Cari mahasiswa</span><input className={`${selectClass} pl-3`} placeholder="Cari NIM atau nama" value={search} onChange={(event) => setSearch(event.target.value)} /></label></div>
      {message && <p role="status" className="border-b border-slate-100 bg-indigo-50 px-5 py-3 text-sm text-indigo-800">{message}</p>}
      {loading ? <div className="p-12 text-center text-sm text-slate-500">Memuat daftar mahasiswa dan nilai…</div> : rows.length === 0 ? <div className="p-12 text-center"><h3 className="font-semibold text-slate-900">{classId ? 'Belum ada mahasiswa pada kelas ini' : 'Pilih kelas untuk memulai'}</h3><p className="mt-1 text-sm text-slate-500">Daftarkan mahasiswa melalui menu Data Mahasiswa terlebih dahulu.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">No.</th><th className="px-5 py-3">NIM</th><th className="px-5 py-3">Nama mahasiswa</th><th className="px-5 py-3">Nilai / {range.max}</th><th className="px-5 py-3">Feedback / catatan</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{visible.map((row, index) => <tr key={row.studentId} className="hover:bg-slate-50/70"><td className="px-5 py-3.5 text-slate-500">{index + 1}</td><td className="px-5 py-3.5 font-mono text-xs text-slate-600">{row.nim}</td><td className="px-5 py-3.5 font-medium text-slate-900">{row.name}</td><td className="px-5 py-3.5"><input aria-label={`Nilai ${row.name}`} className="w-24 rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" type="number" min={range.min} max={range.max} step="0.1" placeholder="—" value={row.score ?? ''} onChange={(event) => update(row.studentId, { score: event.target.value === '' ? null : Number(event.target.value) })} /></td><td className="px-5 py-3.5"><input aria-label={`Feedback ${row.name}`} className="w-full min-w-52 rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="Tambahkan catatan (opsional)" value={row.feedback} onChange={(event) => update(row.studentId, { feedback: event.target.value })} /></td><td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${row.score === null ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'}`}>{row.score === null ? 'Belum dinilai' : 'Sudah dinilai'}</span>{row.previous?.audit.length ? <span className="ml-2 text-xs text-indigo-700" title="Nilai ini memiliki riwayat perubahan">Riwayat {row.previous.audit.length}</span> : null}</td></tr>)}{visible.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">Mahasiswa tidak ditemukan.</td></tr>}</tbody></table></div>}
      <div className="flex flex-col gap-3 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center"><p aria-live="polite" className={`text-sm ${dirty ? 'text-amber-700' : 'text-slate-500'}`}>{dirty ? 'Ada perubahan yang belum disimpan.' : 'Perubahan tersimpan.'}</p>{rows.some((row) => row.previous) && <input className="w-full max-w-sm rounded-md border border-slate-200 px-3 py-2 text-xs" placeholder="Alasan perubahan nilai (opsional)" value={reason} onChange={(event) => setReason(event.target.value)} />}</div><button type="button" onClick={() => void save()} disabled={!rows.length || saving || loading} className="rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50">{saving ? 'Menyimpan…' : 'Simpan nilai'}</button></div>
    </section>
  </main></PageContainer>;
}

export default function InputNilaiPage() {
  return (
    <Suspense fallback={<PageContainer><p className="py-12 text-center text-sm text-slate-500">Memuat halaman input nilai…</p></PageContainer>}>
      <InputNilaiContent />
    </Suspense>
  );
}
