# ClassMate — Dashboard Asisten Dosen

**ClassMate** adalah aplikasi web untuk membantu Asisten Dosen (Asdos) dalam mengelola kelas, mata kuliah, data mahasiswa, jadwal pertemuan, penilaian, hingga rekapitulasi nilai akhir secara terstruktur.

## Fitur Utama

- **Autentikasi (`/login`)**: Login aman menggunakan Supabase Auth untuk asisten dosen dan administrator.
- **Dashboard (`/dashboard`)**: Ringkasan semester aktif, statistik kelas, dan aktivitas penilaian.
- **Data Kelas (`/data-kelas`)**: Pengelolaan kelas, jadwal kuliah, serta daftar pertemuan (`Pertemuan`).
- **Mata Kuliah (`/mata-kuliah`)**: Pengelolaan daftar mata kuliah beserta skema dan bobot penilaian.
- **Mahasiswa (`/mahasiswa` & `/mahasiswa/[id]`)**: Pengelolaan data mahasiswa (termasuk import CSV) serta halaman detail profil dan riwayat nilai mahasiswa.
- **Input Nilai (`/input-nilai`)**: Pengisian nilai mahasiswa per komponen penilaian/pertemuan (dengan peringatan perubahan belum disimpan dan pencatatan `GradeAuditLog`).
- **Rekap Nilai (`/rekap-nilai`)**: Tinjauan nilai per pertemuan/komponen lengkap dengan filter, ekspor CSV, dan modal riwayat perubahan nilai (`GradeAuditLog`).
- **Pengaturan (`/pengaturan`)**: Pengelolaan profil pengguna dan batas rentang nilai minimum/maksimum. *(Skema bobot komponen dan UI aktivasi semester masih dalam rencana; API `/api/semesters` sudah tersedia.)*

## Teknologi yang Digunakan

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, Material UI (`@mui/material`), Sonner
- **Data Fetching & Form**: TanStack React Query, React Hook Form, Zod
- **Database & ORM**: PostgreSQL dengan Prisma ORM
- **Autentikasi**: Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`)
- **Utilitas**: `read-excel-file`, `date-fns`

## Struktur Direktori Utama

- `app/(dashboard)/` — Halaman utama aplikasi (dashboard, kelas, mata kuliah, mahasiswa, input nilai, rekap nilai, pengaturan)
- `app/api/` — Route handlers API (`classes`, `dashboard`, `mahasiswa`, `mata-kuliah`, `nilai`, `pertemuan`, `profile`, `rekap`, `semesters`)
- `app/login/` — Halaman autentikasi
- `prisma/` — Skema database (`schema.prisma`) dan migrasi Prisma
- `src/` — Komponen UI, helper, dan konfigurasi client (termasuk Supabase client)

## Menjalankan Secara Lokal

1. **Install dependencies**:

```bash
npm install
```

2. **Konfigurasi environment variables** di file `.env`:

```env
DATABASE_URL="..."
DIRECT_URL="..."
NEXT_PUBLIC_SUPABASE_URL="..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
SUPABASE_SERVICE_ROLE_KEY="..."
```

3. **Sinkronisasi Prisma & database**:

```bash
npx prisma generate
npx prisma migrate deploy
```

4. **Jalankan development server**:

```bash
npm run dev
```

5. **Perintah tambahan**:

```bash
npm test          # Menjalankan unit test dengan Vitest
npm run db:seed   # Menjalankan seed database (prisma/seed.ts)
npm run lint      # Mengecek lint dengan ESLint
```

Buka [http://localhost:3000](http://localhost:3000) di browser untuk mengakses aplikasi.
