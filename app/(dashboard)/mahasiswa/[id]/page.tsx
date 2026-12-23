'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PageContainer } from '../../../../src/components/layout/PageContainer';

type Audit = { id: string; oldScore: number | null; newScore: number | null; changedAt: string; reason: string | null; user: { name: string } };
type Grade = { id: string; nilai: number | null; feedback: string | null; gradedAt: string | null; pertemuan: { number: number } | null; komponenNilai: { nama: string; maxScore: number }; gradedByUser: { name: string }; auditLogs: Audit[] };
type Detail = { id: string; nim: string; name: string; email: string | null; status: string; enrollments: { kelas: { code: string; mataKuliah: { name: string }; semester: { academicYear: string } }; nilai: Grade[] }[] };

export default function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [student, setStudent] = useState<Detail | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    params.then(({ id }) => fetch(`/api/mahasiswa/${id}`, { credentials: 'include' })).then(async (response) => {
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Data mahasiswa tidak ditemukan.');
      if (active) setStudent(result.data as Detail);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Data gagal dimuat.'); });
    return () => { active = false; };
  }, [params]);
  const grades = student?.enrollments.flatMap((enrollment) => enrollment.nilai.map((grade) => ({ ...grade, classCode: enrollment.kelas.code, courseName: enrollment.kelas.mataKuliah.name }))).sort((a, b) => (b.pertemuan?.number ?? 0) - (a.pertemuan?.number ?? 0)) ?? [];
  const audits = grades.flatMap((grade) => grade.auditLogs.map((audit) => ({ ...audit, component: grade.komponenNilai.nama, meeting: grade.pertemuan?.number, classCode: grade.classCode }))).sort((a, b) => b.changedAt.localeCompare(a.changedAt));

  return <PageContainer><main className="space-y-6">
    <Link href="/mahasiswa" className="text-sm font-medium text-indigo-700 hover:underline">← Kembali ke mahasiswa</Link>
    {error ? <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center"><h1 className="text-xl font-bold text-slate-900">Data mahasiswa tidak dapat dimuat</h1><p className="mt-2 text-sm text-slate-500">{error}</p></section> : student ? <>
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-start gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-lg font-bold text-indigo-800">{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><div><p className="font-mono text-sm text-slate-500">{student.nim}</p><h1 className="mt-1 text-3xl font-bold text-slate-900">{student.name}</h1><p className="mt-1 text-sm text-slate-600">{student.email || 'Email belum tersedia'} · {student.enrollments.map((item) => item.kelas.code).join(', ') || 'Belum terdaftar di kelas'}</p></div></div><div className="mt-6"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{student.status}</span></div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-bold text-slate-900">Timeline Nilai &amp; Feedback</h2><p className="mt-1 text-sm text-slate-500">Nilai untuk semua kelas yang dapat Anda akses</p>{grades.length ? <div className="mt-5 space-y-5">{grades.map((grade) => <article key={grade.id} className="border-l-2 border-indigo-100 pl-5"><div className="relative"><span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full bg-indigo-600 ring-4 ring-white"/><p className="text-xs text-slate-500">{grade.classCode} · {grade.courseName} · Pertemuan {grade.pertemuan?.number ?? '—'} · {grade.komponenNilai.nama}</p><p className="mt-1 text-2xl font-bold text-slate-900">{grade.nilai ?? 'Belum dinilai'}{grade.nilai !== null && <span className="text-sm font-medium text-slate-500"> / {grade.komponenNilai.maxScore}</span>}</p><p className="mt-1 text-sm text-slate-600">{grade.feedback || 'Belum ada feedback.'}</p><p className="mt-1 text-xs text-slate-400">{grade.gradedAt ? new Date(grade.gradedAt).toLocaleString('id-ID') : 'Belum ada waktu penilaian'} · {grade.gradedByUser.name}</p></div></article>)}</div> : <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Belum ada catatan nilai untuk mahasiswa ini.</p>}</section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-bold text-slate-900">Riwayat perubahan nilai</h2>{audits.length ? <div className="mt-4 divide-y divide-slate-100">{audits.map((audit) => <div key={audit.id} className="py-3"><p className="text-sm font-semibold text-slate-800">{audit.oldScore ?? '—'} <span className="text-slate-400">→</span> {audit.newScore ?? '—'} <span className="font-normal text-slate-500">· {audit.component}, Pertemuan {audit.meeting ?? '—'}</span></p><p className="mt-1 text-xs text-slate-500">{audit.classCode} · {audit.user.name} · {new Date(audit.changedAt).toLocaleString('id-ID')}{audit.reason ? ` · Alasan: ${audit.reason}` : ''}</p></div>)}</div> : <p className="mt-2 text-sm text-slate-500">Belum ada perubahan nilai yang tercatat.</p>}</section>
    </> : <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center"><h1 className="text-xl font-bold text-slate-900">Memuat data mahasiswa…</h1></section>}
  </main></PageContainer>;
}
