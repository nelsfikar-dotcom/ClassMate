import { describe, expect, it, vi } from 'vitest';

vi.mock('./prisma', () => ({
  prisma: {},
}));

import { computeGrade, convertScoreToLetter, type GradePolicy, type GradeScaleItem } from './grade-policy';
import { GradePolicyCreateSchema } from './validations';
import { GradeLetter } from '../types/enums';

const DEFAULT_SCALES: GradeScaleItem[] = [
  { letter: GradeLetter.A, minScore: 85, maxScore: 100, pass: true },
  { letter: GradeLetter.AB, minScore: 80, maxScore: 84, pass: true },
  { letter: GradeLetter.B, minScore: 75, maxScore: 79, pass: true },
  { letter: GradeLetter.BC, minScore: 70, maxScore: 74, pass: true },
  { letter: GradeLetter.C, minScore: 65, maxScore: 69, pass: true },
  { letter: GradeLetter.D, minScore: 50, maxScore: 64, pass: false },
  { letter: GradeLetter.E, minScore: 0, maxScore: 49, pass: false },
];

const DEFAULT_POLICY: GradePolicy = {
  id: 'default-indonesia',
  name: 'Standar Indonesia (Default)',
  isDefault: true,
  institutionId: null,
  scales: DEFAULT_SCALES,
};

describe('convertScoreToLetter', () => {
  it('maps boundary scores to expected letters and pass flags', () => {
    expect(convertScoreToLetter(100, DEFAULT_SCALES)).toEqual({ letter: 'A', pass: true });
    expect(convertScoreToLetter(85, DEFAULT_SCALES)).toEqual({ letter: 'A', pass: true });
    expect(convertScoreToLetter(84, DEFAULT_SCALES)).toEqual({ letter: 'AB', pass: true });
    expect(convertScoreToLetter(65, DEFAULT_SCALES)).toEqual({ letter: 'C', pass: true });
    expect(convertScoreToLetter(64, DEFAULT_SCALES)).toEqual({ letter: 'D', pass: false });
    expect(convertScoreToLetter(49, DEFAULT_SCALES)).toEqual({ letter: 'E', pass: false });
    expect(convertScoreToLetter(0, DEFAULT_SCALES)).toEqual({ letter: 'E', pass: false });
  });

  it('falls back to E / fail when no scale matches', () => {
    expect(convertScoreToLetter(90, [])).toEqual({ letter: 'E', pass: false });
  });
});

describe('computeGrade', () => {
  it('computes final weighted grade when all components total 100%', () => {
    const result = computeGrade(
      [
        { nilai: 80, maxScore: 100, bobot: 30 },
        { nilai: 90, maxScore: 100, bobot: 40 },
        { nilai: 85, maxScore: 100, bobot: 30 },
      ],
      DEFAULT_POLICY
    );

    expect(result).toEqual({
      nilaiAngka: 85.5,
      nilaiHuruf: 'A',
      statusKelulusan: 'LULUS',
      totalBobot: 100,
      isFinal: true,
    });
  });

  it('renormalizes interim grade when only some components are graded', () => {
    const result = computeGrade(
      [
        { nilai: 80, maxScore: 100, bobot: 40 },
        { nilai: null, maxScore: 100, bobot: 60 },
      ],
      DEFAULT_POLICY
    );

    expect(result).toEqual({
      nilaiAngka: 80,
      nilaiHuruf: 'AB',
      statusKelulusan: 'LULUS',
      totalBobot: 40,
      isFinal: false,
    });
  });

  it('supports components with custom maxScore', () => {
    const result = computeGrade(
      [
        { nilai: 40, maxScore: 50, bobot: 50 },
        { nilai: 35, maxScore: 50, bobot: 50 },
      ],
      DEFAULT_POLICY
    );

    expect(result).toEqual({
      nilaiAngka: 75,
      nilaiHuruf: 'B',
      statusKelulusan: 'LULUS',
      totalBobot: 100,
      isFinal: true,
    });
  });

  it('returns 0 and TIDAK_LULUS when no components are graded', () => {
    const result = computeGrade(
      [
        { nilai: null, maxScore: 100, bobot: 50 },
        { nilai: null, maxScore: 100, bobot: 50 },
      ],
      DEFAULT_POLICY
    );

    expect(result).toEqual({
      nilaiAngka: 0,
      nilaiHuruf: 'E',
      statusKelulusan: 'TIDAK_LULUS',
      totalBobot: 0,
      isFinal: false,
    });
  });

  it('clamps computed scores to [0, 100]', () => {
    const over = computeGrade([{ nilai: 120, maxScore: 100, bobot: 100 }], DEFAULT_POLICY);
    const under = computeGrade([{ nilai: -10, maxScore: 100, bobot: 100 }], DEFAULT_POLICY);

    expect(over.nilaiAngka).toBe(100);
    expect(under.nilaiAngka).toBe(0);
  });
});

describe('GradePolicyCreateSchema', () => {
  it('accepts a continuous 0-100 scale', () => {
    const parsed = GradePolicyCreateSchema.safeParse({
      name: 'Standar Indonesia',
      isDefault: true,
      scale: DEFAULT_SCALES,
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects a scale with gaps or missing 0/100 bounds', () => {
    const withGap = GradePolicyCreateSchema.safeParse({
      name: 'Invalid Gap',
      scale: [
        { letter: 'A', minScore: 86, maxScore: 100, pass: true },
        { letter: 'E', minScore: 0, maxScore: 84, pass: false },
      ],
    });
    const missingZero = GradePolicyCreateSchema.safeParse({
      name: 'Missing Zero',
      scale: [{ letter: 'A', minScore: 10, maxScore: 100, pass: true }],
    });

    expect(withGap.success).toBe(false);
    expect(missingZero.success).toBe(false);
  });
});
