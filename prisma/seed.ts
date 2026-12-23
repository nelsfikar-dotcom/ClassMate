import { PrismaClient, SemesterType } from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULT_SCALES = [
  { letter: 'A', minScore: 85, maxScore: 100, pass: true },
  { letter: 'AB', minScore: 80, maxScore: 84, pass: true },
  { letter: 'B', minScore: 75, maxScore: 79, pass: true },
  { letter: 'BC', minScore: 70, maxScore: 74, pass: true },
  { letter: 'C', minScore: 65, maxScore: 69, pass: true },
  { letter: 'D', minScore: 50, maxScore: 64, pass: false },
  { letter: 'E', minScore: 0, maxScore: 49, pass: false },
];

async function seedGradePolicy() {
  const existing = await prisma.gradePolicy.findFirst({
    where: { isDefault: true },
    include: { scales: true },
  });

  if (existing) {
    console.log(`Default GradePolicy already exists: ${existing.name}`);
    return existing;
  }

  const policy = await prisma.gradePolicy.create({
    data: {
      name: 'Standar Indonesia (Default)',
      isDefault: true,
      scales: {
        create: DEFAULT_SCALES,
      },
    },
    include: { scales: true },
  });

  console.log(`Created default GradePolicy: ${policy.name} (${policy.scales.length} scales)`);
  return policy;
}

async function seedActiveSemester() {
  const existingActive = await prisma.semesterAkademik.findFirst({
    where: { isActive: true },
  });

  const semester = await prisma.semesterAkademik.upsert({
    where: {
      type_academicYear: {
        type: SemesterType.GANJIL,
        academicYear: '2026/2027',
      },
    },
    update: {},
    create: {
      name: 'Ganjil 2026/2027',
      type: SemesterType.GANJIL,
      academicYear: '2026/2027',
      startDate: new Date('2026-09-01T00:00:00.000Z'),
      endDate: new Date('2027-01-31T23:59:59.000Z'),
      isActive: !existingActive,
    },
  });

  console.log(`Semester ready: ${semester.name} (active: ${semester.isActive})`);
  return semester;
}

async function main() {
  console.log('Seeding ClassMate database...');
  await seedGradePolicy();
  await seedActiveSemester();
  console.log('Seed completed.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
