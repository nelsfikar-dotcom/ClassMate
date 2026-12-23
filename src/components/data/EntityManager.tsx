'use client';

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PageContainer } from '../layout/PageContainer';
import { fetchApi } from '../../lib/api';

type Row = Record<string, string | number | null> & { id: string };
type Field = { key: string; label: string; type?: 'text' | 'number' | 'email' | 'select'; required?: boolean; placeholder?: string; options?: { value: string; label: string }[] };
type Collection = 'classes' | 'subjects' | 'students';

const inputClass = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
const fieldSets: Record<Collection, Field[]> = {
  classes: [
    { key: 'code', label: 'Kode kelas', required: true, placeholder: 'TI-2026-C' },
    { key: 'name', label: 'Nama kelas', required: true },
    { key: 'mataKuliahId', label: 'Mata kuliah', type: 'select', required: true },
    { key: 'academicYear', label: 'Tahun akademik', required: true, placeholder: '2026 atau 2026/2027' },
    { key: 'semesterType', label: 'Semester', type: 'select', required: true, options: [{ value: 'GANJIL', label: 'Ganjil' }, { value: 'GENAP', label: 'Genap' }] },
    { key: 'capacity', label: 'Kapasitas', type: 'number', required: true },
  ],
  subjects: [
    { key: 'code', label: 'Kode mata kuliah', required: true, placeholder: 'IF301' },
    { key: 'name', label: 'Nama mata kuliah', required: true },
    { key: 'sks', label: 'SKS', type: 'number', required: true },
  ],
  students: [
    { key: 'nim', label: 'NIM', required: true },
    { key: 'name', label: 'Nama lengkap', required: true },
    { key: 'email', label: 'Email (opsional)', type: 'email' },
    { key: 'classId', label: 'Daftarkan ke kelas', type: 'select', options: [{ value: '', label: 'Belum memilih kelas' }] },
  ],
};

const config: Record<Collection, { title: string; noun: string; endpoint: string; search: string[]; columns: { key: string; label: string; mono?: boolean }[] }> = {
  classes: { title: 'Data Kelas', noun: 'Kelas', endpoint: '/api/classes', search: ['code', 'name', 'course'], columns: [{ key: 'code', label: 'Kode Kelas', mono: true }, { key: 'name', label: 'Nama Kelas' }, { key: 'academicYear', label: 'Tahun Akademik' }, { key: 'course', label: 'Mata Kuliah' }, { key: 'students', label: 'Mahasiswa' }, { key: 'statusLabel', label: 'Status' }] },
  subjects: { title: 'Mata Kuliah', noun: 'Mata Kuliah', endpoint: '/api/mata-kuliah', search: ['code', 'name', 'classes'], columns: [{ key: 'code', label: 'Kode MK', mono: true }, { key: 'name', label: 'Mata Kuliah' }, { key: 'sks', label: 'SKS' }, { key: 'classes', label: 'Kelas Terkait' }] },
  students: { title: 'Daftar Mahasiswa', noun: 'Mahasiswa', endpoint: '/api/mahasiswa', search: ['nim', 'name', 'email', 'classes'], columns: [{ key: 'nim', label: 'NIM', mono: true }, { key: 'name', label: 'Nama Mahasiswa' }, { key: 'classes', label: 'Kelas' }, { key: 'email', label: 'Email' }, { key: 'statusLabel', label: 'Status' }] },
};

function parseCsv(text: string): string[][] {
  const content = text.replace(/^\uFEFF/, '');
  const firstLine = content.split(/\r?\n/, 1)[0] ?? '';
  const delimiter = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const records: string[][] = [];
  let record: string[] = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < content.length; index += 1) {
    const character = content[index];
    if (character === '"') {
      if (quoted && content[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && character === delimiter) {
      record.push(value.trim());
      value = '';
    } else if (!quoted && (character === '\n' || character === '\r')) {
      if (character === '\r' && content[index + 1] === '\n') index += 1;
      record.push(value.trim());
      if (record.some((cell) => cell !== '')) records.push(record);
      record = [];
      value = '';
    } else {
      value += character;
    }
  }

  record.push(value.trim());
  if (record.some((cell) => cell !== '')) records.push(record);
  return records;
}

export function EntityManager({ collection }: { collection: Collection }) {
  const settings = config[collection];
  const [rows, setRows] = useState<Row[]>([]);
  const [courses, setCourses] = useState<Row[]>([]);
  const [classes, setClasses] = useState<Row[]>([]);
  const [search, setSearch] = useState('');
  const [studentLetter, setStudentLetter] = useState('');
  const [studentSort, setStudentSort] = useState<'name-asc' | 'name-desc' | 'nim-asc' | 'nim-desc'>('name-asc');
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [importClassId, setImportClassId] = useState('');
  const [loading, setLoading] = useState(true);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, courseRows, classRows] = await Promise.all([
        fetchApi<Record<string, unknown>[]>(settings.endpoint),
        collection === 'classes' ? fetchApi<Record<string, unknown>[]>('/api/mata-kuliah') : Promise.resolve([]),
        collection === 'students' ? fetchApi<Record<string, unknown>[]>('/api/classes') : Promise.resolve([]),
      ]);
      const mapped = data.map((item) => {
        if (collection === 'classes') {
          const semester = item.semester as Record<string, unknown>;
          const course = item.mataKuliah as Record<string, unknown>;
          return { ...item, id: String(item.id), academicYear: String(semester?.academicYear ?? ''), course: String(course?.name ?? ''), students: Number(item.studentCount ?? 0), statusLabel: item.status === 'ARSIP' ? 'Diarsipkan' : 'Aktif' } as unknown as Row;
        }
        if (collection === 'subjects') {
          const linked = item.kelas as Record<string, unknown>[] ?? [];
          return { ...item, id: String(item.id), classes: linked.map((row) => String(row.code)).join(', ') || '—' } as unknown as Row;
        }
        const linked = item.classes as Record<string, unknown>[] ?? [];
        return { ...item, id: String(item.id), classes: linked.map((row) => String(row.code)).join(', ') || '—', statusLabel: String(item.status) } as unknown as Row;
      });
      setRows(mapped);
      setCourses(courseRows.map((item) => ({ id: String(item.id), code: String(item.code), name: String(item.name), label: `${item.code} · ${item.name}` })) as Row[]);
      setClasses(classRows.map((item) => ({ id: String(item.id), code: String(item.code), name: String(item.name), status: String(item.status) })) as Row[]);
      setNotice('');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Data gagal dimuat.');
    } finally { setLoading(false); }
  }, [collection, settings.endpoint]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!dialog) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDialog(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [dialog]);

  const visible = useMemo(() => {
    const filtered = rows.filter((row) => {
      const matchesSearch = settings.search.map((key) => String(row[key] ?? '')).join(' ').toLowerCase().includes(search.trim().toLowerCase());
      const matchesLetter = collection !== 'students' || !studentLetter || String(row.name ?? '').trim().toLocaleUpperCase('id-ID').startsWith(studentLetter);
      return matchesSearch && matchesLetter;
    });
    if (collection !== 'students') return filtered;
    const [field, direction] = studentSort.split('-') as ['name' | 'nim', 'asc' | 'desc'];
    const sign = direction === 'asc' ? 1 : -1;
    return filtered.sort((a, b) => String(a[field] ?? '').localeCompare(String(b[field] ?? ''), 'id', { numeric: true, sensitivity: 'base' }) * sign);
  }, [collection, rows, search, settings.search, studentLetter, studentSort]);
  const fields = useMemo(() => fieldSets[collection].map((field) => {
    if (field.key === 'mataKuliahId') return { ...field, options: courses.map((row) => ({ value: row.id, label: String(row.label) })) };
    if (field.key === 'classId') return { ...field, options: [{ value: '', label: 'Belum memilih kelas' }, ...classes.filter((row) => row.status !== 'ARSIP').map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` }))] };
    return field;
  }), [collection, courses, classes]);

  function openForm(row?: Row) {
    setEditing(row ?? null);
    const initial: Record<string, string> = {};
    if (row) {
      for (const field of fields) initial[field.key] = String(row[field.key] ?? '');
      if (collection === 'classes') {
        const full = rows.find((candidate) => candidate.id === row.id) as Row & { mataKuliahId?: string; semester?: { type?: string } };
        initial.mataKuliahId = String((full as unknown as { mataKuliahId?: string }).mataKuliahId ?? '');
        initial.semesterType = String((full as unknown as { semester?: { type?: string } }).semester?.type ?? 'GANJIL');
        initial.capacity = String(row.capacity ?? 100);
      }
      if (collection === 'students') {
        const student = row as unknown as { enrollments?: { kelas: { id: string } }[] };
        initial.classId = student.enrollments?.[0]?.kelas.id ?? '';
      }
    } else if (collection === 'classes') initial.capacity = '100';
    setValues(initial);
    setNotice('');
    setDialog(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const body: Record<string, unknown> = { ...values };
      if (collection === 'classes') { body.capacity = Number(values.capacity); }
      if (collection === 'subjects') body.sks = Number(values.sks);
      const url = collection === 'classes' ? '/api/classes' : collection === 'subjects' ? '/api/mata-kuliah' : '/api/mahasiswa';
      if (editing) {
        const itemUrl = `${url}/${editing.id}`;
        if (collection === 'classes' && values.academicYear) delete body.academicYear;
        if (collection !== 'students') delete body.classId;
        await fetchApi(itemUrl, 'PATCH', body);
      } else await fetchApi(url, 'POST', body);
      setDialog(false);
      setNotice(`${settings.noun} berhasil disimpan.`);
      await load();
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Data gagal disimpan.'); }
    finally { setBusy(false); }
  }

  async function archive(row: Row) {
    if (!window.confirm(collection === 'classes' ? `Arsipkan kelas ${row.code}?` : collection === 'students' ? `Ubah status ${row.name} menjadi Cuti?` : `Hapus mata kuliah ${row.code}?`)) return;
    try {
      if (collection === 'classes') await fetchApi(`/api/classes/${row.id}`, 'PATCH', { status: row.status === 'ARSIP' ? 'AKADEMIK' : 'ARSIP' });
      else if (collection === 'students') await fetchApi(`/api/mahasiswa/${row.id}`, 'PATCH', { status: 'CUTI' });
      else await fetchApi(`/api/mata-kuliah/${row.id}`, 'DELETE');
      setNotice('Perubahan berhasil disimpan.');
      await load();
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Aksi gagal.'); }
  }

  async function deleteStudent(row: Row) {
    if (!window.confirm(`Hapus permanen mahasiswa ${row.name} (${row.nim})? Semua enrollment, nilai, feedback, dan riwayat audit terkait akan ikut dihapus. Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await fetchApi(`/api/mahasiswa/${row.id}`, 'DELETE', { deleteAcademicHistory: true });
      await load();
      setNotice(`Mahasiswa ${row.name} berhasil dihapus.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Mahasiswa gagal dihapus.');
    }
  }

  async function importStudents(file?: File) {
    if (!file) return;
    setBusy(true);
    setNotice('Membaca file mahasiswa…');
    try {
      let sheetRows: (string | number | boolean | Date | null)[][];
      if (/\.xlsx$/i.test(file.name)) {
        const { readSheet } = await import('read-excel-file/browser');
        sheetRows = await readSheet(file);
      } else if (/\.csv$/i.test(file.name)) {
        sheetRows = parseCsv(await file.text());
      } else {
        setNotice('Pilih file Excel .xlsx atau CSV. Jika file masih .xls, simpan ulang sebagai .xlsx.');
        return;
      }

      if (sheetRows.length < 2) { setNotice('File belum memiliki baris mahasiswa.'); return; }
      const headers = sheetRows[0].map((value) => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, ''));
      const indexOf = (...names: string[]) => headers.findIndex((value) => names.includes(value));
      const nimIndex = indexOf('nim', 'nomorindukmahasiswa');
      const nameIndex = indexOf('nama', 'namalengkap', 'namamahasiswa', 'fullname');
      const emailIndex = headers.findIndex((value) => value.includes('email'));
      const classIndex = indexOf('kelas', 'kodekelas', 'classcode');
      if (nimIndex < 0 || nameIndex < 0) { setNotice('File harus memiliki kolom NIM dan Nama.'); return; }
      if (classIndex < 0 && !importClassId) { setNotice('Tambahkan kolom Kode Kelas di file, atau pilih satu kelas tujuan di samping tombol impor.'); return; }

      const existingNims = new Set(rows.map((row) => String(row.nim ?? '').trim().toLowerCase()));
      const importedNims = new Set<string>();
      const errors: string[] = [];
      const data: { nim: string; name: string; email: string | null; classId: string }[] = [];
      sheetRows.slice(1).forEach((row, index) => {
        const values = row.map((value) => String(value ?? '').trim());
        if (values.every((value) => !value)) return;
        const nim = values[nimIndex] ?? '';
        const name = values[nameIndex] ?? '';
        const rowNumber = index + 2;
        if (!nim || !name) { errors.push(`baris ${rowNumber}: NIM atau nama kosong`); return; }
        const normalizedNim = nim.toLowerCase();
        if (existingNims.has(normalizedNim) || importedNims.has(normalizedNim)) { errors.push(`baris ${rowNumber}: NIM ${nim} duplikat`); return; }
        importedNims.add(normalizedNim);
        const classCode = classIndex < 0 ? '' : values[classIndex] ?? '';
        const kelas = classCode
          ? classes.find((item) => String(item.code).trim().toLowerCase() === classCode.toLowerCase())
          : classes.find((item) => item.id === importClassId);
        if (!kelas) { errors.push(`baris ${rowNumber}: kelas ${classCode || 'tujuan'} tidak ditemukan`); return; }
        data.push({ nim, name, email: emailIndex < 0 ? null : values[emailIndex] || null, classId: kelas.id });
      });
      if (errors.length) {
        const summary = errors.slice(0, 5).join('; ');
        setNotice(`Impor dibatalkan: ${summary}${errors.length > 5 ? `; dan ${errors.length - 5} masalah lainnya` : ''}. Periksa file lalu coba lagi.`);
        return;
      }
      if (!data.length) { setNotice('Tidak ada baris mahasiswa yang bisa diimpor.'); return; }
      await fetchApi('/api/mahasiswa', 'POST', { students: data });
      await load();
      setNotice(`${data.length} mahasiswa berhasil diimpor.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : 'File gagal dibaca atau diimpor.'); }
    finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  return <PageContainer><main className="space-y-5">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-1 text-sm font-medium text-indigo-700">Data akademik</p><h1 className="text-3xl font-bold tracking-tight text-slate-900">{settings.title}</h1><p className="mt-2 text-sm text-slate-600">Cari dan kelola informasi akademik.</p></div><div className="flex flex-wrap items-center gap-2">{collection === 'students' && <><select aria-label="Kelas tujuan untuk impor" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 sm:w-56" value={importClassId} onChange={(event) => setImportClassId(event.target.value)}><option value="">Kelas dari kolom file</option>{classes.filter((row) => row.status !== 'ARSIP').map((row) => <option key={row.id} value={row.id}>{row.code} · {row.name}</option>)}</select><input ref={fileInput} type="file" accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv" className="sr-only" disabled={busy} onChange={(event) => void importStudents(event.target.files?.[0])} /><button type="button" disabled={busy} onClick={() => fileInput.current?.click()} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{busy ? 'Membaca file…' : 'Import Excel/CSV'}</button><span className="w-full text-xs text-slate-500 sm:w-auto">Kolom: NIM, Nama, Email, Kode Kelas</span></>}<button onClick={() => openForm()} className="rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800">Tambah {settings.noun}</button></div></header>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center"><input className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 sm:flex-1" type="search" placeholder={`Cari ${settings.noun.toLowerCase()}...`} value={search} onChange={(event) => setSearch(event.target.value)} />{collection === 'students' && <><select aria-label="Filter huruf awal nama" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 sm:w-36" value={studentLetter} onChange={(event) => setStudentLetter(event.target.value)}><option value="">Semua abjad</option>{'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => <option key={letter} value={letter}>Nama: {letter}</option>)}</select><select aria-label="Urutkan mahasiswa" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 sm:w-48" value={studentSort} onChange={(event) => setStudentSort(event.target.value as typeof studentSort)}><option value="name-asc">Nama: A–Z</option><option value="name-desc">Nama: Z–A</option><option value="nim-asc">NIM: terkecil</option><option value="nim-desc">NIM: terbesar</option></select></>}</div>
      {notice && <p role="status" className="border-b border-slate-100 bg-indigo-50 px-4 py-2 text-sm text-indigo-800">{notice}</p>}
      <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{settings.columns.map((column) => <th key={column.key} className="px-4 py-3">{column.label}</th>)}<th className="px-4 py-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-slate-100">{visible.map((row) => <tr key={row.id} className="hover:bg-slate-50/70">{settings.columns.map((column) => <td key={column.key} className={`px-4 py-3.5 ${column.mono ? 'font-mono text-xs text-indigo-800' : 'text-slate-700'}`}>{column.key === 'statusLabel' ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{row.statusLabel}</span> : collection === 'students' && column.key === 'name' ? <Link href={`/mahasiswa/${row.id}`} className="font-medium text-indigo-700 hover:underline">{row.name}</Link> : row[column.key] ?? '—'}</td>)}<td className="px-4 py-3.5 text-right"><button onClick={() => openForm(row)} className="mr-3 font-medium text-indigo-700 hover:underline">Edit</button>{collection === 'students' ? <><button type="button" onClick={() => void archive(row)} className="mr-3 font-medium text-slate-500 hover:text-amber-700">Tandai cuti</button><button type="button" onClick={() => void deleteStudent(row)} className="font-medium text-slate-500 hover:text-rose-700">Hapus</button></> : <button type="button" onClick={() => void archive(row)} className="font-medium text-slate-500 hover:text-rose-700">{collection === 'classes' ? row.status === 'ARSIP' ? 'Aktifkan' : 'Arsipkan' : 'Hapus'}</button>}</td></tr>)}{!loading && visible.length === 0 && <tr><td colSpan={settings.columns.length + 1} className="px-4 py-12 text-center text-slate-500">{notice ? 'Data belum dapat dimuat.' : rows.length > 0 ? 'Tidak ada data yang sesuai dengan pencarian atau filter.' : 'Belum ada data. Tambahkan data untuk memulai.'}</td></tr>}{loading && <tr><td colSpan={settings.columns.length + 1} className="px-4 py-12 text-center text-slate-500">Memuat data…</td></tr>}</tbody></table></div>
      <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">Menampilkan {visible.length} dari {rows.length} data.</div></section>
    {dialog && <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(false); }}>
      <form role="dialog" aria-modal="true" aria-labelledby="entity-dialog-title" onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div><h2 id="entity-dialog-title" className="text-xl font-bold text-slate-900">{editing ? 'Edit' : 'Tambah'} {settings.noun}</h2><p className="mt-1 text-sm text-slate-500">Periksa kembali informasi sebelum menyimpan.</p></div>
        {fields.map((field) => {
          const fixedOnEdit = Boolean(editing && collection === 'classes' && ['mataKuliahId', 'academicYear', 'semesterType'].includes(field.key));
          return (
            <label key={field.key} className="block text-sm font-medium text-slate-700">
              {field.label}{field.required && ' *'}
              {field.type === 'select' ? (
                <select autoFocus={fields[0]?.key === field.key} className={inputClass} disabled={fixedOnEdit} required={field.required && !fixedOnEdit} value={values[field.key] ?? ''} onChange={(event) => setValues((old) => ({ ...old, [field.key]: event.target.value }))}>
                  <option value="">Pilih {field.label.toLowerCase()}</option>
                  {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              ) : (
                <input autoFocus={fields[0]?.key === field.key} className={inputClass} disabled={fixedOnEdit} type={field.type ?? 'text'} min={field.type === 'number' ? 1 : undefined} required={field.required} placeholder={field.placeholder} value={values[field.key] ?? ''} onChange={(event) => setValues((old) => ({ ...old, [field.key]: event.target.value }))} />
              )}
            </label>
          );
        })}
        <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setDialog(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Batal</button><button disabled={busy} type="submit" className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Menyimpan…' : 'Simpan'}</button></div>
      </form>
    </div>}
  </main></PageContainer>;
}
