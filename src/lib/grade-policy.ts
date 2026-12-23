// Grade computation and conversion utilities
// Based on architecture v2.6 §5.7 and §5.8

import { z } from 'zod';
import { prisma } from './prisma';
import { GradeScaleItemSchema } from './validations';
import { GradeLetter } from '../types/enums';

export interface GradeScaleItem extends z.infer<typeof GradeScaleItemSchema> {
  letter: GradeLetter;
}

export interface GradePolicy {
  id: string;
  name: string;
  isDefault: boolean;
  institutionId: string | null;
  scales: GradeScaleItem[];
}

export interface ComputedGrade {
  nilaiAngka: number;     // Numeric score 0-100
  nilaiHuruf: string;     // Letter grade (A, AB, B, BC, C, D, E)
  statusKelulusan: 'LULUS' | 'TIDAK_LULUS';
  totalBobot: number;     // Sum of weights for graded components
  isFinal: boolean;       // true if totalBobot === 100
}

/**
 * Convert numeric score to letter grade using policy scale
 */
export function convertScoreToLetter(
  score: number,
  scale: GradeScaleItem[]
): { letter: string; pass: boolean } {
  // Scale is already validated to be continuous 0-100
  for (const item of scale) {
    if (score >= item.minScore && score <= item.maxScore) {
      return { letter: item.letter, pass: item.pass };
    }
  }
  // Fallback (should never happen with valid scale)
  return { letter: 'E', pass: false };
}

/**
 * Compute final/interim grade from component scores
 *
 * Formula (Final): nilaiAngka = Σ (nilai_i / maxScore_i * bobot_i) for all components (totalBobot = 100)
 * Formula (Interim): nilaiAngka = Σ (nilai_i / maxScore_i * bobot_i) / Σ(bobot_graded) * 100 — renormalized to 100 scale
 */
export function computeGrade(
  componentScores: Array<{
    nilai: number | null;      // null = not graded
    maxScore: number;
    bobot: number;
  }>,
  gradePolicy: GradePolicy
): ComputedGrade {
  let weightedSum = 0;
  let totalBobotGraded = 0;
  let totalBobotAll = 0;

  for (const comp of componentScores) {
    totalBobotAll += comp.bobot;
    if (comp.nilai !== null) {
      const ratio = comp.nilai / comp.maxScore;
      weightedSum += ratio * comp.bobot;
      totalBobotGraded += comp.bobot;
    }
  }

  let nilaiAngka: number;
  const isFinal = totalBobotGraded === totalBobotAll && totalBobotAll === 100;

  if (totalBobotGraded === 0) {
    // No grades yet
    nilaiAngka = 0;
  } else if (isFinal) {
    // Final grade: totalBobot = 100
    nilaiAngka = weightedSum;
  } else {
    // Interim grade: renormalize to 100 scale
    nilaiAngka = (weightedSum / totalBobotGraded) * 100;
  }

  // Clamp to valid range
  nilaiAngka = Math.max(0, Math.min(100, Math.round(nilaiAngka * 100) / 100));

  const { letter: nilaiHuruf, pass } = convertScoreToLetter(nilaiAngka, gradePolicy.scales);
  const statusKelulusan = pass ? 'LULUS' : 'TIDAK_LULUS';

  return {
    nilaiAngka,
    nilaiHuruf,
    statusKelulusan,
    totalBobot: totalBobotGraded,
    isFinal,
  };
}

/**
 * Get the default grade policy (cached)
 */
let defaultPolicyCache: GradePolicy | null = null;
let defaultPolicyCacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function getDefaultGradePolicy(): Promise<GradePolicy> {
  const now = Date.now();
  if (defaultPolicyCache && now - defaultPolicyCacheTime < CACHE_TTL) {
    return defaultPolicyCache;
  }

  const policy = await prisma.gradePolicy.findFirst({
    where: { isDefault: true },
    include: { scales: true },
  });

  if (!policy) {
    // Return hardcoded default as fallback (Indonesian Standard)
    defaultPolicyCache = {
      id: 'default-indonesia',
      name: 'Standar Indonesia (Default)',
      isDefault: true,
      institutionId: null,
      scales: [
        { letter: 'A' as GradeLetter, minScore: 85, maxScore: 100, pass: true },
        { letter: 'AB' as GradeLetter, minScore: 80, maxScore: 84, pass: true },
        { letter: 'B' as GradeLetter, minScore: 75, maxScore: 79, pass: true },
        { letter: 'BC' as GradeLetter, minScore: 70, maxScore: 74, pass: true },
        { letter: 'C' as GradeLetter, minScore: 65, maxScore: 69, pass: true },
        { letter: 'D' as GradeLetter, minScore: 50, maxScore: 64, pass: false },
        { letter: 'E' as GradeLetter, minScore: 0, maxScore: 49, pass: false },
      ],
    };
  } else {
    defaultPolicyCache = {
      id: policy.id,
      name: policy.name,
      isDefault: policy.isDefault,
      institutionId: policy.institutionId,
      scales: policy.scales.map((s) => ({
        letter: s.letter as GradeLetter,
        minScore: s.minScore,
        maxScore: s.maxScore,
        pass: s.pass,
      })),
    };
  }

  defaultPolicyCacheTime = now;
  return defaultPolicyCache;
}

/**
 * Get grade policy by ID
 */
export async function getGradePolicyById(id: string): Promise<GradePolicy | null> {
  const policy = await prisma.gradePolicy.findUnique({
    where: { id },
    include: { scales: true },
  });

  if (!policy) return null;

  const result: GradePolicy = {
    id: policy.id,
    name: policy.name,
    isDefault: policy.isDefault,
    institutionId: policy.institutionId,
    scales: policy.scales.map((s) => ({
      letter: s.letter as GradeLetter,
      minScore: s.minScore,
      maxScore: s.maxScore,
      pass: s.pass,
    })),
  };
  return result;
}

/**
 * Get grade policy for a semester or mata kuliah (with fallback to default)
 */
export async function getApplicableGradePolicy(
  semesterId?: string,
  mataKuliahId?: string
): Promise<GradePolicy> {
  // Check semester-specific policy
  if (semesterId) {
    const semester = await prisma.semesterAkademik.findUnique({
      where: { id: semesterId },
      include: { gradePolicies: { include: { scales: true } } },
    });
    if (semester?.gradePolicies && semester.gradePolicies.length > 0) {
      const policy = semester.gradePolicies[0];
      return {
        id: policy.id,
        name: policy.name,
        isDefault: policy.isDefault,
        institutionId: policy.institutionId,
        scales: policy.scales.map((s) => ({
          letter: s.letter as GradeLetter,
          minScore: s.minScore,
          maxScore: s.maxScore,
          pass: s.pass,
        })),
      };
    }
  }

  // Check mata kuliah-specific policy
  if (mataKuliahId) {
    const mataKuliah = await prisma.mataKuliah.findUnique({
      where: { id: mataKuliahId },
      include: { gradePolicies: { include: { scales: true } } },
    });
    if (mataKuliah?.gradePolicies && mataKuliah.gradePolicies.length > 0) {
      const policy = mataKuliah.gradePolicies[0];
      return {
        id: policy.id,
        name: policy.name,
        isDefault: policy.isDefault,
        institutionId: policy.institutionId,
        scales: policy.scales.map((s) => ({
          letter: s.letter as GradeLetter,
          minScore: s.minScore,
          maxScore: s.maxScore,
          pass: s.pass,
        })),
      };
    }
  }

  // Fallback to default
  return getDefaultGradePolicy();
}

/**
 * Validate grade policy scale (for API validation)
 */
export function validateGradeScale(scale: GradeScaleItem[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (scale.length === 0) {
    errors.push('Scale must have at least one item');
    return { valid: false, errors };
  }

  // Check coverage
  const sorted = [...scale].sort((a, b) => a.minScore - b.minScore);

  if (sorted[0].minScore !== 0) {
    errors.push('Scale must start at 0');
  }

  if (sorted[sorted.length - 1].maxScore !== 100) {
    errors.push('Scale must end at 100');
  }

  // Check continuity
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].maxScore + 1 !== sorted[i + 1].minScore) {
      errors.push(`Gap between ${sorted[i].letter} (max ${sorted[i].maxScore}) and ${sorted[i + 1].letter} (min ${sorted[i + 1].minScore})`);
    }
  }

  // Check overlaps
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].maxScore >= sorted[i + 1].minScore) {
      errors.push(`Overlap between ${sorted[i].letter} and ${sorted[i + 1].letter}`);
    }
  }

  // Check valid letter grades
  const validLetters = ['A', 'AB', 'B', 'BC', 'C', 'D', 'E'];
  for (const item of scale) {
    if (!validLetters.includes(item.letter)) {
      errors.push(`Invalid letter grade: ${item.letter}`);
    }
  }

  return { valid: errors.length === 0, errors };
}