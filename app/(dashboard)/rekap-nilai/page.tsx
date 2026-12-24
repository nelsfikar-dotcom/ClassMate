'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PageContainer } from '../../../src/components/layout/PageContainer';
import { fetchApi } from '../../../src/lib/api';

type ClassItem = { id: string; code: string; name: string; mataKuliahId: string; mataKuliah: { id: string; name: string; code: string } };
type GradeRow = {
  id: string;
  classId: string;
  classCode: string;
  courseId: string;
  courseName: string;
  academicYear: string;
  meeting: number | null;
  component: string;
  componentWeight?: number;
  nim: string;
  name: string;
  score: number | null;
  maxScore: number;
  feedback: string;
  gradedAt: string | null;
  gradedBy: string;
  audit: { id: string; changedAt: string; changedBy: string; oldScore: number | null; newScore: number | null; reason: string | null }[];
};

const fieldClass = 'w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500';

function csvCell(value: string | number) {
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

function toLetterGrade(score: number): { letter: string; pass: boolean } {
  if (score >= 85) return { letter: 'A', pass: true };
  if (score >= 80) return { letter: 'AB', pass: true };
  if (score >= 75) return { letter: 'B', pass: true };
  if (score >= 70) return { letter: 'BC', pass: true };
  if (score >= 65) return { letter: 'C', pass: true };
  if (score >= 50) return { letter: 'D', pass: false };
  return { letter: 'E', pass: false };
}

export default function RekapNilaiPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [rows, setRows] = useState<GradeRow[]>([]);
  const [classFilter, setClassFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [meeting, setMeeting] = useState('');
  const [component, setComponent] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'detail' | 'pivot'>('detail');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [auditRow, setAuditRow] = useState<GradeRow | null>(null);

  useEffect(() => {
    fetchApi<ClassItem[]>('/api/classes')
      .then(setClasses)
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Data kelas gagal dimuat.'));
  }, []);

  const courses = useMemo(
    () => Array.from(new Map(classes.map((item) => [item.mataKuliahId, item.mataKuliah])).values()),
    [classes]
  );

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (classFilter) params.set('classId', classFilter);
    if (courseFilter) params.set('courseId', courseFilter);
    if (meeting) params.set('meeting', meeting);
    if (component) params.set('component', component);
    if (status) params.set('status', status);
    if (search.trim()) params.set('search', search.trim());
    try {
      setRows(await fetchApi<GradeRow[]>(`/api/rekap?${params.toString()}`));
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Rekap nilai gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [classFilter, courseFilter, meeting, component, status, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 200);
    return () => window.clearTimeout(timer);
  }, [load]);

  const scored = rows.flatMap((row) => (row.score === null ? [] : [row.score]));
  const average = scored.length ? scored.reduce((sum, score) => sum + score, 0) / scored.length : 0;

  const pivotData = useMemo(() => {
    const compNames = new Map<string, number>();
    const students = new Map<
      string,
      {
        key: string;
        classCode: string;
        courseName: string;
        nim: string;
        name: string;
        buckets: Map<string, { sumRatio: number; count: number; weight: number }>;
      }
    >();

    for (const row of rows) {
      const weight = row.componentWeight && row.componentWeight > 0 ? row.componentWeight : 1;
      if (!compNames.has(row.component)) {
        compNames.set(row.component, weight);
      }
      const key = `${row.classCode}__${row.nim}`;
      let student = students.get(key);
      if (!student) {
        student = {
          key,
          classCode: row.classCode,
          courseName: row.courseName,
          nim: row.nim,
          name: row.name,
          buckets: new Map(),
        };
        students.set(key, student);
      }
      if (row.score !== null && row.maxScore > 0) {
        const bucket = student.buckets.get(row.component) ?? { sumRatio: 0, count: 0, weight };
        bucket.sumRatio += (row.score / row.maxScore) * 100;
        bucket.count += 1;
        bucket.weight = weight;
        student.buckets.set(row.component, bucket);
      }
    }

    const columns = Array.from(compNames.entries()).map(([name, weight]) => ({ name, weight }));
    const studentRows = Array.from(students.values())
      .sort((a, b) => a.classCode.localeCompare(b.classCode) || a.nim.localeCompare(b.nim))
      .map((student) => {
        const scores: Record<string, number | null> = {};
        let weightedSum = 0;
        let totalWeight = 0;
        for (const col of columns) {
          const bucket = student.buckets.get(col.name);
          if (bucket && bucket.count > 0) {
            const avgScore = Math.round((bucket.sumRatio / bucket.count) * 100) / 100;
            scores[col.name] = avgScore;
            weightedSum += avgScore * col.weight;
            totalWeight += col.weight;
          } else {
            scores[col.name] = null;
          }
        }
        const finalScore = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) / 100 : null;
        const grade = finalScore !== null ? toLetterGrade(finalScore) : null;
        return {
          key: student.key,
          classCode: student.classCode,
          courseName: student.courseName,
          nim: student.nim,
          name: student.name,
          scores,
          finalScore,
          letter: grade?.letter ?? '—',
          pass: grade?.pass ?? null,
        };
      });

    return { columns, rows: studentRows };
  }, [rows]);

  function getExportMatrix(): (string | number)[][] {
    if (viewMode === 'pivot') {
      return [
        [
          'Kelas',
          'Mata Kuliah',
          'NIM',
          'Nama',
          ...pivotData.columns.map((c) => `${c.name} (${c.weight}%)`),
          'Nilai Akhir',
          'Huruf',
          'Status',
        ],
        ...pivotData.rows.map((row) => [
          row.classCode,
          row.courseName,
          row.nim,
          row.name,
          ...pivotData.columns.map((c) => row.scores[c.name] ?? ''),
          row.finalScore ?? '',
          row.letter,
          row.pass === null ? '' : row.pass ? 'LULUS' : 'TIDAK LULUS',
        ]),
      ];
    }
    return [
      ['Kelas', 'Mata Kuliah', 'Tahun Akademik', 'Pertemuan', 'Komponen', 'NIM', 'Nama', 'Nilai', 'Maksimum', 'Feedback', 'Waktu Input'],
      ...rows.map((row) => [
        row.classCode,
        row.courseName,
        row.academicYear,
        row.meeting ?? '',
        row.component,
        row.nim,
        row.name,
        row.score ?? '',
        row.maxScore,
        row.feedback,
        row.gradedAt ? new Date(row.gradedAt).toLocaleString('id-ID') : '',
      ]),
    ];
  }

  function exportCsv() {
    const values = getExportMatrix();
    const csv = values.map((line) => line.map((value) => csvCell(value)).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = viewMode === 'pivot' ? 'rekap-nilai-akhir-classmate.csv' : 'rekap-nilai-classmate.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function exportXlsx() {
    setExporting(true);
    try {
      const XLSX = await import('xlsx');
      const worksheet = XLSX.utils.aoa_to_sheet(getExportMatrix());
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, viewMode === 'pivot' ? 'Nilai Akhir' : 'Detail Nilai');
      XLSX.writeFile(
        workbook,
        viewMode === 'pivot' ? 'rekap-nilai-akhir-classmate.xlsx' : 'rekap-nilai-classmate.xlsx'
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal mengekspor file Excel.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <PageContainer>
      <main className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-medium text-indigo-700">Penilaian / Rekap Nilai</p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Rekap nilai</h1>
            <p className="mt-2 text-sm text-slate-600">Tinjau hasil penilaian, mode pivot nilai akhir, atau ekspor ke CSV / Excel.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              disabled={!rows.length}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Ekspor CSV
            </button>
            <button
              type="button"
              onClick={exportXlsx}
              disabled={!rows.length || exporting}
              className="rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              {exporting ? 'Menyiapkan…' : 'Ekspor .xlsx'}
            </button>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Rata-rata nilai</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{scored.length ? average.toFixed(1) : '—'}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Nilai tertinggi</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{scored.length ? Math.max(...scored) : '—'}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Nilai terendah</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{scored.length ? Math.min(...scored) : '—'}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Sudah dinilai</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {scored.length}
              <span className="text-base font-medium text-slate-500"> / {rows.length} baris</span>
            </p>
          </article>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-slate-900">Rekap nilai mahasiswa</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {viewMode === 'pivot'
                    ? 'Ringkasan nilai akhir per mahasiswa dihitung dari rata-rata tiap komponen dan bobotnya.'
                    : 'Nilai kosong berbeda dari nilai 0. Perubahan nilai tercatat di riwayat.'}
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('detail')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    viewMode === 'detail' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Detail
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('pivot')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    viewMode === 'pivot' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Pivot Nilai Akhir
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
              <select aria-label="Filter kelas" className={fieldClass} value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>
                <option value="">Semua kelas</option>
                {classes.map((item) => <option key={item.id} value={item.id}>{item.code}</option>)}
              </select>
              <select aria-label="Filter mata kuliah" className={fieldClass} value={courseFilter} onChange={(event) => setCourseFilter(event.target.value)}>
                <option value="">Semua mata kuliah</option>
                {courses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <select aria-label="Filter pertemuan" className={fieldClass} value={meeting} onChange={(event) => setMeeting(event.target.value)}>
                <option value="">Semua pertemuan</option>
                {Array.from({ length: 16 }, (_, index) => index + 1).map((value) => (
                  <option key={value} value={value}>Pertemuan {value}</option>
                ))}
              </select>
              <select aria-label="Filter komponen" className={fieldClass} value={component} onChange={(event) => setComponent(event.target.value)}>
                <option value="">Semua komponen</option>
                {['Tugas', 'Praktik', 'Kuis', 'UTS', 'UAS', 'Proyek'].map((value) => <option key={value}>{value}</option>)}
              </select>
              <input
                aria-label="Cari mahasiswa"
                className={`${fieldClass} sm:min-w-48`}
                placeholder="Cari NIM atau nama"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <select aria-label="Filter status nilai" className={fieldClass} value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">Semua status</option>
                <option value="dinilai">Sudah dinilai</option>
                <option value="belum">Belum dinilai</option>
              </select>
            </div>
          </div>

          {error && <p role="alert" className="border-b border-slate-100 bg-rose-50 px-5 py-3 text-sm text-rose-700">{error}</p>}

          {viewMode === 'detail' ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Kelas</th>
                    <th className="px-4 py-3">Mata kuliah</th>
                    <th className="px-4 py-3">Pertemuan / Komponen</th>
                    <th className="px-4 py-3">NIM</th>
                    <th className="px-4 py-3">Nama mahasiswa</th>
                    <th className="px-4 py-3">Nilai</th>
                    <th className="px-4 py-3">Feedback</th>
                    <th className="px-4 py-3">Status / Riwayat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3.5 font-mono text-xs text-indigo-800">{row.classCode}</td>
                      <td className="px-4 py-3.5 text-slate-700">{row.courseName}</td>
                      <td className="px-4 py-3.5 text-slate-600">P{row.meeting ?? '—'} · {row.component}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{row.nim}</td>
                      <td className="px-4 py-3.5 font-medium text-slate-900">{row.name}</td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums text-slate-900">
                        {row.score === null ? <span className="font-normal text-slate-400">—</span> : `${row.score} / ${row.maxScore}`}
                      </td>
                      <td className="max-w-sm px-4 py-3.5 text-slate-600">{row.feedback || <span className="text-slate-400">—</span>}</td>
                      <td className="px-4 py-3.5">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${row.score === null ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'}`}>
                          {row.score === null ? 'Belum dinilai' : 'Sudah dinilai'}
                        </span>
                        {row.audit.length > 0 && (
                          <button type="button" onClick={() => setAuditRow(row)} className="ml-2 text-xs font-medium text-indigo-700 underline-offset-2 hover:underline">
                            {row.audit.length} perubahan
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!loading && rows.length === 0 && (
                    <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-500">Belum ada nilai yang cocok dengan filter.</td></tr>
                  )}
                  {loading && (
                    <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-500">Memuat rekap dari database…</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Kelas</th>
                    <th className="px-4 py-3">NIM</th>
                    <th className="px-4 py-3">Nama mahasiswa</th>
                    {pivotData.columns.map((col) => (
                      <th key={col.name} className="px-4 py-3 text-right">
                        {col.name}
                        <span className="ml-1 font-normal text-slate-400">({col.weight}%)</span>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right">Nilai Akhir</th>
                    <th className="px-4 py-3 text-center">Huruf</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pivotData.rows.map((row) => (
                    <tr key={row.key}>
                      <td className="px-4 py-3.5 font-mono text-xs text-indigo-800">{row.classCode}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{row.nim}</td>
                      <td className="px-4 py-3.5 font-medium text-slate-900">{row.name}</td>
                      {pivotData.columns.map((col) => (
                        <td key={col.name} className="px-4 py-3.5 text-right tabular-nums text-slate-700">
                          {row.scores[col.name] === null ? <span className="text-slate-400">—</span> : row.scores[col.name]!.toFixed(1)}
                        </td>
                      ))}
                      <td className="px-4 py-3.5 text-right font-bold tabular-nums text-slate-900">
                        {row.finalScore === null ? '—' : row.finalScore.toFixed(1)}
                      </td>
                      <td className="px-4 py-3.5 text-center font-bold text-indigo-700">{row.letter}</td>
                      <td className="px-4 py-3.5 text-center">
                        {row.pass === null ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              row.pass ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {row.pass ? 'Lulus' : 'Tidak lulus'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!loading && pivotData.rows.length === 0 && (
                    <tr>
                      <td colSpan={6 + pivotData.columns.length} className="px-5 py-12 text-center text-slate-500">
                        Belum ada data mahasiswa yang cocok dengan filter.
                      </td>
                    </tr>
                  )}
                  {loading && (
                    <tr>
                      <td colSpan={6 + pivotData.columns.length} className="px-5 py-12 text-center text-slate-500">
                        Memuat rekap dari database…
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            {viewMode === 'pivot'
              ? `Menampilkan ${pivotData.rows.length} mahasiswa dari ${rows.length} baris nilai.`
              : `Menampilkan ${rows.length} baris nilai.`}
          </div>
        </section>

        {auditRow && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="audit-modal-title" onClick={() => setAuditRow(null)}>
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 id="audit-modal-title" className="text-lg font-bold text-slate-900">Riwayat Perubahan Nilai</h3>
                  <p className="mt-1 text-sm text-slate-600">{auditRow.name} ({auditRow.nim}) · {auditRow.classCode} · P{auditRow.meeting ?? '—'} {auditRow.component}</p>
                </div>
                <button type="button" onClick={() => setAuditRow(null)} aria-label="Tutup riwayat" className="rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800">✕</button>
              </div>
              <ul className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
                {auditRow.audit.map((entry) => (
                  <li key={entry.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{entry.oldScore ?? '—'} → {entry.newScore ?? '—'}</span>
                      <span className="text-xs text-slate-500">{new Date(entry.changedAt).toLocaleString('id-ID')}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">Diubah oleh: <span className="font-medium text-slate-800">{entry.changedBy}</span></p>
                    {entry.reason && <p className="mt-1 text-xs text-slate-600">Alasan: {entry.reason}</p>}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex justify-end">
                <button type="button" onClick={() => setAuditRow(null)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Tutup</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </PageContainer>
  );
}
