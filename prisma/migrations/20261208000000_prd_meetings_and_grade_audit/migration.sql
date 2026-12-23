CREATE TYPE "PertemuanStatus" AS ENUM ('TERJADWAL', 'SELESAI', 'DIBATALKAN');

ALTER TABLE "Mahasiswa" ALTER COLUMN "email" DROP NOT NULL;
ALTER TABLE "Mahasiswa" ALTER COLUMN "programStudi" SET DEFAULT '';
ALTER TABLE "Mahasiswa" ALTER COLUMN "angkatan" SET DEFAULT 0;
CREATE UNIQUE INDEX "KomponenNilai_skemaPenilaianVersiId_nama_key" ON "KomponenNilai"("skemaPenilaianVersiId", "nama");

CREATE TABLE "Pertemuan" (
  "id" TEXT NOT NULL,
  "kelasId" TEXT NOT NULL,
  "number" INTEGER NOT NULL,
  "date" TIMESTAMP(3),
  "topic" TEXT,
  "status" "PertemuanStatus" NOT NULL DEFAULT 'TERJADWAL',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Pertemuan_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Nilai" ADD COLUMN "pertemuanId" TEXT;
ALTER TABLE "Nilai" ADD COLUMN "feedback" TEXT;

CREATE TABLE "GradeAuditLog" (
  "id" TEXT NOT NULL,
  "nilaiId" TEXT NOT NULL,
  "oldScore" DOUBLE PRECISION,
  "newScore" DOUBLE PRECISION,
  "oldFeedback" TEXT,
  "newFeedback" TEXT,
  "changedBy" TEXT NOT NULL,
  "reason" TEXT,
  "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GradeAuditLog_pkey" PRIMARY KEY ("id")
);

DROP INDEX "Nilai_enrollmentId_komponenNilaiId_key";
CREATE UNIQUE INDEX "Nilai_enrollmentId_pertemuanId_komponenNilaiId_key"
  ON "Nilai"("enrollmentId", "pertemuanId", "komponenNilaiId");
CREATE INDEX "Nilai_pertemuanId_idx" ON "Nilai"("pertemuanId");
CREATE UNIQUE INDEX "Pertemuan_kelasId_number_key" ON "Pertemuan"("kelasId", "number");
CREATE INDEX "Pertemuan_kelasId_date_idx" ON "Pertemuan"("kelasId", "date");
CREATE INDEX "Pertemuan_status_idx" ON "Pertemuan"("status");
CREATE INDEX "GradeAuditLog_nilaiId_changedAt_idx" ON "GradeAuditLog"("nilaiId", "changedAt");
CREATE INDEX "GradeAuditLog_changedBy_idx" ON "GradeAuditLog"("changedBy");

ALTER TABLE "Pertemuan" ADD CONSTRAINT "Pertemuan_kelasId_fkey"
  FOREIGN KEY ("kelasId") REFERENCES "Kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Nilai" ADD CONSTRAINT "Nilai_pertemuanId_fkey"
  FOREIGN KEY ("pertemuanId") REFERENCES "Pertemuan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "GradeAuditLog" ADD CONSTRAINT "GradeAuditLog_nilaiId_fkey"
  FOREIGN KEY ("nilaiId") REFERENCES "Nilai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "GradeAuditLog" ADD CONSTRAINT "GradeAuditLog_changedBy_fkey"
  FOREIGN KEY ("changedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
