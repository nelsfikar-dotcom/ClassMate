'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '../../../src/components/layout/PageContainer';
import { queryKeys } from '../../../src/lib/query-keys';

type DashboardData = {
  userName: string;
  counts: { classes: number; subjects: number; students: number; pending: number };
  classes: { id: string; code: string; name: string; year: string; subject: string; students: number }[];
  recent: { id: string; student: string; classCode: string; subject: string; meeting: number | null; component: string; score: number | null; updatedAt: string }[];
};
type ApiResult<T> = { success: boolean; data: T; error?: string };

export default function DashboardPage() {
  const { data, error } = useQuery({
    queryKey: queryKeys.dashboard.stats,
    queryFn: async () => {
      const response = await fetch('/api/dashboard', { credentials: 'include' });
      const result = await response.json() as ApiResult<DashboardData>;
      if (!response.ok || !result.success) throw new Error(result.error || 'Dashboard gagal dimuat.');
      return result.data;
    },
  });

  const cards = [
    { label: 'Kelas aktif', value: data?.counts.classes, href: '/data-kelas', icon: 'class', color: 'bg-indigo-50 text-indigo-800' },
    { label: 'Mata kuliah', value: data?.counts.subjects, href: '/mata-kuliah', icon: 'menu_book', color: 'bg-blue-50 text-blue-800' },
    { label: 'Mahasiswa terdaftar', value: data?.counts.students, href: '/mahasiswa', icon: 'groups', color: 'bg-emerald-50 text-emerald-800' },
    { label: 'Belum memiliki nilai', value: data?.counts.pending, href: '/input-nilai', icon: 'edit_note', color: 'bg-amber-50 text-amber-800' },
  ];

  return <PageContainer><main className="space-y-6">
    <section className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-medium text-indigo-700">Dashboard</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Selamat datang{data?.userName ? `, ${data.userName}` : ''}</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Ringkasan kelas dan progres penilaian Anda.</p></div><Link href="/input-nilai" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800">Input nilai</Link></section>
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error.message}</p>}
    <section><div className="mb-3 flex items-center justify-between"><h2 className="text-base font-bold text-slate-900">Ringkasan</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <Link key={card.label} href={card.href} className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-600">{card.label}</span><span className={`material-symbols-outlined flex h-9 w-9 items-center justify-center rounded-lg ${card.color}`} aria-hidden="true">{card.icon}</span></div><p className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-slate-900">{card.value ?? '—'}</p><p className="mt-1 text-xs text-slate-500 group-hover:text-indigo-700">Lihat detail →</p></Link>)}</div></section>
    <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-slate-900">Kelas yang ditugaskan</h2><p className="mt-1 text-sm text-slate-500">Pintasan ke kelas aktif Anda</p></div><Link href="/data-kelas" className="text-sm font-semibold text-indigo-700 hover:underline">Semua kelas</Link></div><div className="divide-y divide-slate-100">{data?.classes.map((item, index) => <div key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-800">{String(index + 1).padStart(2, '0')}</span><div className="min-w-0"><p className="truncate font-semibold text-slate-900">{item.name}</p><p className="mt-0.5 text-xs text-slate-500">{item.code} · {item.subject} · {item.year} · {item.students} mahasiswa</p></div></div><Link href={`/input-nilai?classId=${encodeURIComponent(item.id)}`} className="text-sm font-semibold text-indigo-700 hover:underline">Input nilai →</Link></div>)}{data && data.classes.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Belum ada kelas. Tambahkan kelas untuk memulai.</p>}{!data && <p className="py-8 text-center text-sm text-slate-500">Memuat kelas…</p>}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="font-bold text-slate-900">Aktivitas penilaian terbaru</h2><p className="mt-1 text-sm text-slate-500">Pembaruan nilai terbaru</p><div className="mt-4 space-y-4">{data?.recent.map((item) => <div key={item.id} className="flex gap-3"><span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${item.score === null ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'}`}>{item.score === null ? '…' : '✓'}</span><div className="min-w-0"><p className="text-sm text-slate-800">{item.score === null ? 'Nilai belum diisi untuk' : `Nilai ${item.score} tersimpan untuk`} <span className="font-semibold">{item.student}</span></p><p className="mt-0.5 text-xs text-slate-500">{item.classCode} · {item.subject} · {item.component}{item.meeting ? ` · Pertemuan ${item.meeting}` : ''}</p></div></div>)}{data && data.recent.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Belum ada aktivitas nilai.</p>}</div><Link href="/rekap-nilai" className="mt-5 inline-flex text-sm font-semibold text-indigo-700 hover:underline">Buka rekap nilai →</Link></section>
    </div>
  </main></PageContainer>;
}
