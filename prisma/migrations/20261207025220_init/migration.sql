-- CreateEnum
CREATE TYPE "SemesterType" AS ENUM ('GANJIL', 'GENAP');

-- CreateEnum
CREATE TYPE "KelasStatus" AS ENUM ('AKADEMIK', 'ARSIP', 'PERSIAPAN');

-- CreateEnum
CREATE TYPE "MahasiswaStatus" AS ENUM ('AKTIF', 'CUTI', 'LULUS', 'DROP_OUT');

-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('TERDAFTAR', 'DROP', 'SELESAI');

-- CreateEnum
CREATE TYPE "NilaiKategori" AS ENUM ('TUGAS', 'UTS', 'UAS', 'QUIZ', 'KEHADIRAN', 'PROYEK');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ASISTEN_DOSEN', 'DOSEN', 'ADMIN');

-- CreateEnum
CREATE TYPE "OwnershipRole" AS ENUM ('PEMILIK', 'ASISTEN');

-- CreateEnum
CREATE TYPE "SkemaPenilaianStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "SkemaPenilaianVersiStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "Hari" AS ENUM ('SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU');

-- CreateEnum
CREATE TYPE "MigrationAuditStatus" AS ENUM ('FAILED', 'RETRIED', 'SUCCEEDED');

-- CreateTable
CREATE TABLE "SemesterAkademik" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "SemesterType" NOT NULL,
    "academicYear" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SemesterAkademik_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MataKuliah" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sks" INTEGER NOT NULL,
    "description" TEXT,
    "prerequisites" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MataKuliah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkemaPenilaian" (
    "id" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT,
    "mataKuliahId" TEXT NOT NULL,
    "status" "SkemaPenilaianStatus" NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SkemaPenilaian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkemaPenilaianVersi" (
    "id" TEXT NOT NULL,
    "skemaPenilaianId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "SkemaPenilaianVersiStatus" NOT NULL DEFAULT 'DRAFT',
    "totalBobot" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "publishedById" TEXT,
    "archivedAt" TIMESTAMP(3),
    "archivedById" TEXT,
    "createdById" TEXT NOT NULL,
    "migrationWindow" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SkemaPenilaianVersi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kelas" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mataKuliahId" TEXT NOT NULL,
    "semesterId" TEXT NOT NULL,
    "dosenPengampuId" TEXT,
    "capacity" INTEGER NOT NULL,
    "status" "KelasStatus" NOT NULL DEFAULT 'PERSIAPAN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "activeSkemaPenilaianVersiId" TEXT,

    CONSTRAINT "Kelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JadwalKelas" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "day" "Hari" NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "room" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JadwalKelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mahasiswa" (
    "id" TEXT NOT NULL,
    "nim" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "programStudi" TEXT NOT NULL,
    "angkatan" INTEGER NOT NULL,
    "status" "MahasiswaStatus" NOT NULL DEFAULT 'AKTIF',
    "avatar" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mahasiswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Enrollment" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "skemaPenilaianVersiId" TEXT NOT NULL,
    "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "EnrollmentStatus" NOT NULL DEFAULT 'TERDAFTAR',
    "finalGrade" TEXT,
    "finalScore" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Enrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KomponenNilai" (
    "id" TEXT NOT NULL,
    "skemaPenilaianVersiId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kategori" "NilaiKategori" NOT NULL,
    "bobot" INTEGER NOT NULL,
    "maxScore" INTEGER NOT NULL DEFAULT 100,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KomponenNilai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Nilai" (
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "skemaPenilaianVersiId" TEXT NOT NULL,
    "komponenNilaiId" TEXT NOT NULL,
    "nilai" DOUBLE PRECISION,
    "gradedAt" TIMESTAMP(3),
    "gradedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Nilai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'ASISTEN_DOSEN',
    "avatar" TEXT,
    "initials" TEXT NOT NULL,
    "preferences" JSONB NOT NULL DEFAULT '{"theme": "system", "notifications": {"email": true, "inApp": true, "gradeUpdates": true, "enrollmentChanges": false}, "language": "id"}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KelasOwnership" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "OwnershipRole" NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assignedBy" TEXT NOT NULL,

    CONSTRAINT "KelasOwnership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GradePolicy" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "institutionId" TEXT,
    "semesterId" TEXT,
    "mataKuliahId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GradePolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GradeScale" (
    "id" TEXT NOT NULL,
    "gradePolicyId" TEXT NOT NULL,
    "letter" TEXT NOT NULL,
    "minScore" INTEGER NOT NULL,
    "maxScore" INTEGER NOT NULL,
    "pass" BOOLEAN NOT NULL,

    CONSTRAINT "GradeScale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MigrationHistory" (
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "fromSkemaPenilaianVersiId" TEXT NOT NULL,
    "toSkemaPenilaianVersiId" TEXT NOT NULL,
    "migratedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "migratedBy" TEXT NOT NULL,
    "reason" TEXT,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',

    CONSTRAINT "MigrationHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MigrationAudit" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "fromSkemaVersiId" TEXT NOT NULL,
    "toSkemaVersiId" TEXT NOT NULL,
    "migratedBy" TEXT NOT NULL,
    "reason" TEXT,
    "attemptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "error" TEXT,
    "enrollmentIds" TEXT[],
    "status" "MigrationAuditStatus" NOT NULL DEFAULT 'FAILED',

    CONSTRAINT "MigrationAudit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SemesterAkademik_isActive_idx" ON "SemesterAkademik"("isActive");

-- CreateIndex
CREATE INDEX "SemesterAkademik_academicYear_idx" ON "SemesterAkademik"("academicYear");

-- CreateIndex
CREATE UNIQUE INDEX "SemesterAkademik_type_academicYear_key" ON "SemesterAkademik"("type", "academicYear");

-- CreateIndex
CREATE UNIQUE INDEX "MataKuliah_code_key" ON "MataKuliah"("code");

-- CreateIndex
CREATE INDEX "MataKuliah_code_idx" ON "MataKuliah"("code");

-- CreateIndex
CREATE UNIQUE INDEX "SkemaPenilaian_kode_key" ON "SkemaPenilaian"("kode");

-- CreateIndex
CREATE INDEX "SkemaPenilaian_mataKuliahId_idx" ON "SkemaPenilaian"("mataKuliahId");

-- CreateIndex
CREATE INDEX "SkemaPenilaian_createdById_idx" ON "SkemaPenilaian"("createdById");

-- CreateIndex
CREATE INDEX "SkemaPenilaian_status_idx" ON "SkemaPenilaian"("status");

-- CreateIndex
CREATE INDEX "SkemaPenilaianVersi_skemaPenilaianId_idx" ON "SkemaPenilaianVersi"("skemaPenilaianId");

-- CreateIndex
CREATE INDEX "SkemaPenilaianVersi_status_idx" ON "SkemaPenilaianVersi"("status");

-- CreateIndex
CREATE INDEX "SkemaPenilaianVersi_createdById_idx" ON "SkemaPenilaianVersi"("createdById");

-- CreateIndex
CREATE INDEX "SkemaPenilaianVersi_migrationWindow_idx" ON "SkemaPenilaianVersi"("migrationWindow");

-- CreateIndex
CREATE UNIQUE INDEX "SkemaPenilaianVersi_skemaPenilaianId_version_key" ON "SkemaPenilaianVersi"("skemaPenilaianId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "Kelas_code_key" ON "Kelas"("code");

-- CreateIndex
CREATE INDEX "Kelas_mataKuliahId_idx" ON "Kelas"("mataKuliahId");

-- CreateIndex
CREATE INDEX "Kelas_semesterId_idx" ON "Kelas"("semesterId");

-- CreateIndex
CREATE INDEX "Kelas_status_idx" ON "Kelas"("status");

-- CreateIndex
CREATE INDEX "Kelas_dosenPengampuId_idx" ON "Kelas"("dosenPengampuId");

-- CreateIndex
CREATE INDEX "Kelas_activeSkemaPenilaianVersiId_idx" ON "Kelas"("activeSkemaPenilaianVersiId");

-- CreateIndex
CREATE INDEX "JadwalKelas_kelasId_idx" ON "JadwalKelas"("kelasId");

-- CreateIndex
CREATE UNIQUE INDEX "Mahasiswa_nim_key" ON "Mahasiswa"("nim");

-- CreateIndex
CREATE UNIQUE INDEX "Mahasiswa_email_key" ON "Mahasiswa"("email");

-- CreateIndex
CREATE INDEX "Mahasiswa_programStudi_idx" ON "Mahasiswa"("programStudi");

-- CreateIndex
CREATE INDEX "Mahasiswa_angkatan_idx" ON "Mahasiswa"("angkatan");

-- CreateIndex
CREATE INDEX "Mahasiswa_status_idx" ON "Mahasiswa"("status");

-- CreateIndex
CREATE INDEX "Enrollment_kelasId_idx" ON "Enrollment"("kelasId");

-- CreateIndex
CREATE INDEX "Enrollment_mahasiswaId_idx" ON "Enrollment"("mahasiswaId");

-- CreateIndex
CREATE INDEX "Enrollment_skemaPenilaianVersiId_idx" ON "Enrollment"("skemaPenilaianVersiId");

-- CreateIndex
CREATE INDEX "Enrollment_status_idx" ON "Enrollment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_kelasId_mahasiswaId_key" ON "Enrollment"("kelasId", "mahasiswaId");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_id_skemaPenilaianVersiId_key" ON "Enrollment"("id", "skemaPenilaianVersiId");

-- CreateIndex
CREATE INDEX "KomponenNilai_skemaPenilaianVersiId_idx" ON "KomponenNilai"("skemaPenilaianVersiId");

-- CreateIndex
CREATE INDEX "KomponenNilai_kategori_idx" ON "KomponenNilai"("kategori");

-- CreateIndex
CREATE INDEX "Nilai_enrollmentId_idx" ON "Nilai"("enrollmentId");

-- CreateIndex
CREATE INDEX "Nilai_skemaPenilaianVersiId_idx" ON "Nilai"("skemaPenilaianVersiId");

-- CreateIndex
CREATE INDEX "Nilai_komponenNilaiId_idx" ON "Nilai"("komponenNilaiId");

-- CreateIndex
CREATE INDEX "Nilai_gradedBy_idx" ON "Nilai"("gradedBy");

-- CreateIndex
CREATE UNIQUE INDEX "Nilai_enrollmentId_komponenNilaiId_key" ON "Nilai"("enrollmentId", "komponenNilaiId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "KelasOwnership_userId_idx" ON "KelasOwnership"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "KelasOwnership_kelasId_userId_key" ON "KelasOwnership"("kelasId", "userId");

-- CreateIndex
CREATE INDEX "GradePolicy_isDefault_idx" ON "GradePolicy"("isDefault");

-- CreateIndex
CREATE INDEX "GradePolicy_institutionId_idx" ON "GradePolicy"("institutionId");

-- CreateIndex
CREATE INDEX "GradePolicy_semesterId_idx" ON "GradePolicy"("semesterId");

-- CreateIndex
CREATE INDEX "GradePolicy_mataKuliahId_idx" ON "GradePolicy"("mataKuliahId");

-- CreateIndex
CREATE UNIQUE INDEX "GradePolicy_semesterId_mataKuliahId_key" ON "GradePolicy"("semesterId", "mataKuliahId");

-- CreateIndex
CREATE UNIQUE INDEX "GradeScale_gradePolicyId_letter_key" ON "GradeScale"("gradePolicyId", "letter");

-- CreateIndex
CREATE INDEX "MigrationHistory_enrollmentId_idx" ON "MigrationHistory"("enrollmentId");

-- CreateIndex
CREATE INDEX "MigrationHistory_fromSkemaPenilaianVersiId_idx" ON "MigrationHistory"("fromSkemaPenilaianVersiId");

-- CreateIndex
CREATE INDEX "MigrationHistory_toSkemaPenilaianVersiId_idx" ON "MigrationHistory"("toSkemaPenilaianVersiId");

-- CreateIndex
CREATE INDEX "MigrationHistory_migratedAt_idx" ON "MigrationHistory"("migratedAt");

-- CreateIndex
CREATE INDEX "MigrationHistory_status_idx" ON "MigrationHistory"("status");

-- CreateIndex
CREATE INDEX "MigrationAudit_kelasId_idx" ON "MigrationAudit"("kelasId");

-- CreateIndex
CREATE INDEX "MigrationAudit_fromSkemaVersiId_idx" ON "MigrationAudit"("fromSkemaVersiId");

-- CreateIndex
CREATE INDEX "MigrationAudit_toSkemaVersiId_idx" ON "MigrationAudit"("toSkemaVersiId");

-- CreateIndex
CREATE INDEX "MigrationAudit_migratedBy_idx" ON "MigrationAudit"("migratedBy");

-- AddForeignKey
ALTER TABLE "SkemaPenilaian" ADD CONSTRAINT "SkemaPenilaian_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "MataKuliah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkemaPenilaian" ADD CONSTRAINT "SkemaPenilaian_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkemaPenilaianVersi" ADD CONSTRAINT "SkemaPenilaianVersi_skemaPenilaianId_fkey" FOREIGN KEY ("skemaPenilaianId") REFERENCES "SkemaPenilaian"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkemaPenilaianVersi" ADD CONSTRAINT "SkemaPenilaianVersi_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkemaPenilaianVersi" ADD CONSTRAINT "SkemaPenilaianVersi_archivedById_fkey" FOREIGN KEY ("archivedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkemaPenilaianVersi" ADD CONSTRAINT "SkemaPenilaianVersi_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kelas" ADD CONSTRAINT "Kelas_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "MataKuliah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kelas" ADD CONSTRAINT "Kelas_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "SemesterAkademik"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kelas" ADD CONSTRAINT "Kelas_dosenPengampuId_fkey" FOREIGN KEY ("dosenPengampuId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kelas" ADD CONSTRAINT "Kelas_activeSkemaPenilaianVersiId_fkey" FOREIGN KEY ("activeSkemaPenilaianVersiId") REFERENCES "SkemaPenilaianVersi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JadwalKelas" ADD CONSTRAINT "JadwalKelas_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "Kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "Kelas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "Mahasiswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_skemaPenilaianVersiId_fkey" FOREIGN KEY ("skemaPenilaianVersiId") REFERENCES "SkemaPenilaianVersi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KomponenNilai" ADD CONSTRAINT "KomponenNilai_skemaPenilaianVersiId_fkey" FOREIGN KEY ("skemaPenilaianVersiId") REFERENCES "SkemaPenilaianVersi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nilai" ADD CONSTRAINT "Nilai_enrollmentId_skemaPenilaianVersiId_fkey" FOREIGN KEY ("enrollmentId", "skemaPenilaianVersiId") REFERENCES "Enrollment"("id", "skemaPenilaianVersiId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nilai" ADD CONSTRAINT "Nilai_komponenNilaiId_fkey" FOREIGN KEY ("komponenNilaiId") REFERENCES "KomponenNilai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nilai" ADD CONSTRAINT "Nilai_gradedBy_fkey" FOREIGN KEY ("gradedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KelasOwnership" ADD CONSTRAINT "KelasOwnership_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "Kelas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KelasOwnership" ADD CONSTRAINT "KelasOwnership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KelasOwnership" ADD CONSTRAINT "KelasOwnership_assignedBy_fkey" FOREIGN KEY ("assignedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradePolicy" ADD CONSTRAINT "GradePolicy_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "SemesterAkademik"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradePolicy" ADD CONSTRAINT "GradePolicy_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "MataKuliah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradeScale" ADD CONSTRAINT "GradeScale_gradePolicyId_fkey" FOREIGN KEY ("gradePolicyId") REFERENCES "GradePolicy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationHistory" ADD CONSTRAINT "MigrationHistory_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationHistory" ADD CONSTRAINT "MigrationHistory_fromSkemaPenilaianVersiId_fkey" FOREIGN KEY ("fromSkemaPenilaianVersiId") REFERENCES "SkemaPenilaianVersi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationHistory" ADD CONSTRAINT "MigrationHistory_toSkemaPenilaianVersiId_fkey" FOREIGN KEY ("toSkemaPenilaianVersiId") REFERENCES "SkemaPenilaianVersi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationHistory" ADD CONSTRAINT "MigrationHistory_migratedBy_fkey" FOREIGN KEY ("migratedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationAudit" ADD CONSTRAINT "MigrationAudit_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "Kelas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationAudit" ADD CONSTRAINT "MigrationAudit_fromSkemaVersiId_fkey" FOREIGN KEY ("fromSkemaVersiId") REFERENCES "SkemaPenilaianVersi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationAudit" ADD CONSTRAINT "MigrationAudit_toSkemaVersiId_fkey" FOREIGN KEY ("toSkemaVersiId") REFERENCES "SkemaPenilaianVersi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationAudit" ADD CONSTRAINT "MigrationAudit_migratedBy_fkey" FOREIGN KEY ("migratedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================
-- POSTGRESQL-SPECIFIC CONSTRAINTS (Architecture §4.1)
-- These cannot be expressed in Prisma schema
-- ============================================

-- 1. Only ONE PEMILIK per Kelas (I-2)
CREATE UNIQUE INDEX "KelasOwnership_pemilik_unique"
ON "KelasOwnership" ("kelasId")
WHERE "role" = 'PEMILIK';

-- 2. Only ONE active SemesterAkademik at a time (I-3)
CREATE UNIQUE INDEX "SemesterAkademik_active_unique"
ON "SemesterAkademik" ("isActive")
WHERE "isActive" = true;

-- 3. Only ONE PUBLISHED SkemaPenilaian Versi PER PARENT (with migration window exception) (I-1)
CREATE UNIQUE INDEX "SkemaPenilaianVersi_published_unique"
ON "SkemaPenilaianVersi" ("skemaPenilaianId")
WHERE "status" = 'PUBLISHED' AND "migrationWindow" = FALSE;

-- 4. CHECK: totalBobot <= 100 on SkemaPenilaianVersi (I-4)
ALTER TABLE "SkemaPenilaianVersi"
ADD CONSTRAINT "SkemaPenilaianVersi_totalBobot_check"
CHECK ("totalBobot" <= 100);

-- 5. CHECK: startTime < endTime on JadwalKelas (I-5)
-- Architecture §4.1 & §5.11: HH:mm (24-hour) format with minute precision; startTime < endTime
-- Validates both format (HH:mm) and chronological ordering
ALTER TABLE "JadwalKelas"
ADD CONSTRAINT "JadwalKelas_startTime_before_endTime_check"
CHECK (
    "startTime" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    AND "endTime" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    AND "startTime" < "endTime"
);

-- 6. Composite FK for historical grade integrity (I-6)
-- NOTE: Already implemented by Prisma-generated FK at line 495:
-- "Nilai_enrollmentId_skemaPenilaianVersiId_fkey"
-- References Enrollment(id, skemaPenilaianVersiId) via composite unique index Enrollment_id_skemaPenilaianVersiId_key
-- No additional SQL needed — I-6 is SATISFIED by generated migration.
