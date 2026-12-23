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

const GradePolicyUpdateSchema = z.object({
  name: z.string().min(2).max(100),
  isDefault: z.boolean().optional(),
  semesterId: z.string().nullable().optional(),
  mataKuliahId: z.string().nullable().optional(),
  scales: z.array(ScaleInputSchema).min(1),
});

// PUT /api/grade-policies/[id] - Update grade policy & replace scales (ADMIN only)
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const { id } = await context.params;
    const existing = await prisma.gradePolicy.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: { code: ApiErrorCode.NOT_FOUND, message: 'Kebijakan nilai tidak ditemukan' } },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = GradePolicyUpdateSchema.parse(body);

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

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.isDefault) {
        await tx.gradePolicy.updateMany({
          where: { isDefault: true, id: { not: id } },
          data: { isDefault: false },
        });
      }

      await tx.gradeScale.deleteMany({ where: { gradePolicyId: id } });

      return tx.gradePolicy.update({
        where: { id },
        data: {
          name: parsed.name.trim(),
          isDefault: parsed.isDefault ?? existing.isDefault,
          semesterId: parsed.semesterId !== undefined ? parsed.semesterId : existing.semesterId,
          mataKuliahId: parsed.mataKuliahId !== undefined ? parsed.mataKuliahId : existing.mataKuliahId,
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

    return NextResponse.json({ success: true, data: updated });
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
    console.error('Error updating grade policy:', error);
    return NextResponse.json(
      { success: false, error: { code: ApiErrorCode.INTERNAL_ERROR, message: 'Gagal memperbarui kebijakan nilai' } },
      { status: 500 }
    );
  }
}

// DELETE /api/grade-policies/[id] - Delete non-default grade policy (ADMIN only)
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const { id } = await context.params;
    const existing = await prisma.gradePolicy.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: { code: ApiErrorCode.NOT_FOUND, message: 'Kebijakan nilai tidak ditemukan' } },
        { status: 404 }
      );
    }

    if (existing.isDefault) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: ApiErrorCode.VALIDATION_ERROR,
            message: 'Kebijakan default tidak dapat dihapus. Jadikan kebijakan lain sebagai default terlebih dahulu.',
          },
        },
        { status: 400 }
      );
    }

    await prisma.gradePolicy.delete({ where: { id } });
    return NextResponse.json({ success: true, data: null });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message } },
        { status: error.code === 'UNAUTHENTICATED' ? 401 : 403 }
      );
    }
    console.error('Error deleting grade policy:', error);
    return NextResponse.json(
      { success: false, error: { code: ApiErrorCode.INTERNAL_ERROR, message: 'Gagal menghapus kebijakan nilai' } },
      { status: 500 }
    );
  }
}
