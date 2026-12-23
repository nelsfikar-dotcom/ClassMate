'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '../../src/lib/supabase';

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      router.replace(redirectTo);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Login gagal. Periksa koneksi dan konfigurasi autentikasi.');
      setPending(false);
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <div className="mb-8"><img src="/logo.png" alt="ClassMate" className="mb-5 h-12 w-12 rounded-xl object-contain" /><p className="text-sm font-semibold text-indigo-800">ClassMate · Asisten Dosen</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Selamat datang</h1><p className="mt-2 text-sm leading-relaxed text-slate-600">Masuk untuk mengelola kelas, penilaian, dan feedback mahasiswa.</p></div>
      <form onSubmit={signIn} className="space-y-5">
        <label className="block text-sm font-semibold text-slate-700">Email kampus<input className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-3 font-normal outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" type="email" autoComplete="username" required placeholder="nama@kampus.ac.id" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="block text-sm font-semibold text-slate-700">Kata sandi<span className="relative mt-1.5 block"><input className="w-full rounded-lg border border-slate-200 px-3.5 py-3 pr-20 font-normal outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required placeholder="Masukkan kata sandi" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-3 text-xs font-semibold text-indigo-700">{showPassword ? 'Sembunyikan' : 'Lihat'}</button></span></label>
        {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
        <button type="submit" disabled={pending} className="w-full rounded-lg bg-indigo-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-900 disabled:cursor-wait disabled:opacity-60">{pending ? 'Memeriksa akun…' : 'Masuk'}</button>
      </form>
      <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs leading-relaxed text-slate-500">Gunakan akun kampus yang telah didaftarkan oleh administrator ClassMate.</p>
    </section>
  </main>;
}
