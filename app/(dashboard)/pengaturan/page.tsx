'use client';

import { useEffect, useState } from 'react';
import { PageContainer } from '../../../src/components/layout/PageContainer';

type Settings = { name: string; email: string; role: string; minScore: number; maxScore: number };
type ApiResult<T> = { success: boolean; data: T; error?: string };
const field = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

export default function PengaturanPage() {
  const [settings, setSettings] = useState<Settings>({ name: '', email: '', role: '', minScore: 0, maxScore: 100 });
  const [notice, setNotice] = useState('Memuat profil…');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch('/api/profile', { credentials: 'include' }).then(async (response) => {
      const result = await response.json() as ApiResult<{ name: string; email: string; role: string; gradeRange: { min: number; max: number } }>;
      if (!response.ok || !result.success) throw new Error(result.error || 'Profil gagal dimuat.');
      setSettings({ name: result.data.name, email: result.data.email, role: result.data.role, minScore: result.data.gradeRange.min, maxScore: result.data.gradeRange.max });
      setNotice('Pengaturan tersimpan di akun Anda.');
    }).catch((error) => setNotice(error instanceof Error ? error.message : 'Profil gagal dimuat.'));
  }, []);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (settings.minScore >= settings.maxScore) { setNotice('Nilai minimum harus lebih kecil daripada nilai maksimum.'); return; }
    setBusy(true);
    try {
      const response = await fetch('/api/profile', { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: settings.name, minScore: settings.minScore, maxScore: settings.maxScore }) });
      const result = await response.json() as ApiResult<unknown>;
      if (!response.ok || !result.success) throw new Error(result.error || 'Pengaturan gagal disimpan.');
      setNotice('Profil dan rentang nilai berhasil diperbarui.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Pengaturan gagal disimpan.'); }
    finally { setBusy(false); }
  }

  return <PageContainer><main className="space-y-6">
    <header><p className="mb-1 text-sm font-medium text-indigo-700">Konfigurasi / Pengaturan</p><h1 className="text-3xl font-bold tracking-tight text-slate-900">Pengaturan</h1><p className="mt-2 text-sm text-slate-600">Kelola profil dan aturan dasar penilaian ClassMate.</p></header>
    <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
      <form onSubmit={save} className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-6"><div className="mb-5"><h2 className="text-lg font-bold text-slate-900">Profil pengguna</h2><p className="mt-1 text-sm text-slate-500">Profil akun yang sedang masuk.</p></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-slate-700">Nama lengkap<input className={field} required value={settings.name} onChange={(event) => setSettings({ ...settings, name: event.target.value })} /></label><label className="text-sm font-medium text-slate-700">Email<input className={`${field} bg-slate-50`} type="email" readOnly value={settings.email} /></label></div><p className="mt-3 text-xs text-slate-500">Role akun: {settings.role || '—'}</p></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6"><div className="mb-5"><h2 className="text-lg font-bold text-slate-900">Rentang nilai</h2><p className="mt-1 text-sm text-slate-500">Batas ini dipakai untuk validasi saat input nilai.</p></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-slate-700">Nilai minimum<input className={field} type="number" value={settings.minScore} onChange={(event) => setSettings({ ...settings, minScore: Number(event.target.value) })} /></label><label className="text-sm font-medium text-slate-700">Nilai maksimum<input className={field} type="number" value={settings.maxScore} onChange={(event) => setSettings({ ...settings, maxScore: Number(event.target.value) })} /></label></div></section>
        <p role="status" className="text-sm text-indigo-800">{notice}</p><button disabled={busy} type="submit" className="rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50">{busy ? 'Menyimpan…' : 'Simpan pengaturan'}</button>
      </form>
      <div className="space-y-5"><section className="rounded-2xl border border-slate-200 bg-white p-6"><div><h2 className="text-lg font-bold text-slate-900">Bobot komponen</h2><p className="mt-1 text-sm text-slate-500">Formula nilai akhir belum diatur. ClassMate tidak menghitung nilai akhir tanpa bobot resmi.</p></div><div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-sm font-semibold text-slate-800">Belum ada skema bobot</p><p className="mt-1 text-xs leading-relaxed text-slate-500">Nilai disimpan per komponen dan pertemuan. Nilai akhir tidak dihitung otomatis.</p></div></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-bold text-slate-900">Role &amp; hak akses</h2><p className="mt-1 text-sm text-slate-500">Data API dibatasi di server berdasarkan kelas yang ditugaskan.</p><ul className="mt-4 space-y-3 text-sm"><li className="flex justify-between gap-4 border-b border-slate-100 pb-3"><span className="font-semibold text-slate-800">Admin</span><span className="text-right text-slate-500">Konfigurasi dan seluruh data</span></li><li className="flex justify-between gap-4 border-b border-slate-100 pb-3"><span className="font-semibold text-slate-800">Dosen</span><span className="text-right text-slate-500">Kelas dan rekap yang ditugaskan</span></li><li className="flex justify-between gap-4"><span className="font-semibold text-slate-800">Asisten dosen</span><span className="text-right text-slate-500">Pertemuan, nilai, feedback, rekap</span></li></ul></section></div>
    </div>
  </main></PageContainer>;
}
