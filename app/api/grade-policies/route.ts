import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthContext, requireAuth, requireRole, AuthError } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { validateGradeScale, type GradeScaleItem } from '@/lib/grade-policy';
import { ApiErrorCode } from '@/types/api';
import { GradeLetter } from '@/types/enums';

const ScaleInputSchema = z.object({
  letter: z.enum(['A', 'AB', 'B', 'BC', 'C', 'D', 'E']),
  minScore: z.number().int().min(0).max(100),
  maxScore: z.number().int().min(0).max(100),
  pass: z.boolean(),
});

const GradePolicyCreateSchema = z.object({
  name: z.string().min(2, 'Nama kebijakan wajib diisi').max(100),
  isDefault: z.boolean().optional().default(false),
  semesterId: z.string().nullable().optional(),
  mataKuliahId: z.string().nullable().optional(),
  scales: z.array(ScaleInputSchema).min(1, 'Minimal satu rentang nilai huruf'),
});

// GET /api/grade-policies - List all grade policies with scales (authenticated)
export async function GET() {
  try {
    const authContext = await getAuthContext();
    requireAuth(authContext);

    const policies = await prisma.gradePolicy.findMany({
      include: {
        scales: { orderBy: { minScore: 'desc' } },
        semester: { select: { id: true, name: true, academicYear: true } },
        mataKuliah: { select: { id: true, code: true, name: true } },
      },
      orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
    });

    return NextResponse.json({ success: true, data: policies });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message } },
        { status: error.code === 'UNAUTHENTICATED' ? 401 : 403 }
      );
    }
    console.error('Error listing grade policies:', error);
    return NextResponse.json(
      { success: false, error: { code: ApiErrorCode.INTERNAL_ERROR, message: 'Gagal memuat kebijakan nilai' } },
      { status: 500 }
    );
  }
}

// POST /api/grade-policies - Create grade policy (ADMIN only)
export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const body = await request.json();
    const parsed = GradePolicyCreateSchema.parse(body);

    const scaleItems: GradeScaleItem[] = parsed.scales.map((s) => ({
      letter: s.letter as GradeLetter,
      minScore: s.minScore,
      maxScore: s.maxScore,
      pass: s.pass,
    }));

    const validation = validateGradeScale(scaleItems);
    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: ApiErrorCode.VALIDATION_ERROR,
            message: validation.errors[0] || 'Skala nilai tidak valid',
            details: validation.errors,
          },
        },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      if (parsed.isDefault) {
        await tx.gradePolicy.updateMany({ where: { isDefault: true }, data: { isDefault: false } });
      }
      return tx.gradePolicy.create({
        data: {
          name: parsed.name.trim(),
          isDefault: parsed.isDefault,
          semesterId: parsed.semesterId || null,
          mataKuliahId: parsed.mataKuliahId || null,
          scales: {
            create: scaleItems.map((s) => ({
              letter: s.letter,
              minScore: s.minScore,
              maxScore: s.maxScore,
              pass: s.pass,
            })),
          },
        },
        include: {
          scales: { orderBy: { minScore: 'desc' } },
          semester: { select: { id: true, name: true, academicYear: true } },
          mataKuliah: { select: { id: true, code: true, name: true } },
        },
      });
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message } },
        { status: error.code === 'UNAUTHENTICATED' ? 401 : 403 }
      );
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: ApiErrorCode.VALIDATION_ERROR,
            message: error.issues[0]?.message || 'Data kebijakan nilai tidak valid',
          },
        },
        { status: 400 }
      );
    }
    console.error('Error creating grade policy:', error);
    return NextResponse.json(
      { success: false, error: { code: ApiErrorCode.INTERNAL_ERROR, message: 'Gagal membuat kebijakan nilai' } },
      { status: 500 }
    );
  }
}
