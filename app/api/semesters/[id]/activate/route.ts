import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireAuth, requireRole, AuthError } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { SemesterActivateSchema, UUIDSchema } from '@/lib/validations';
import {
  ApiErrorCode,
  type ApiResponse,
  type SemesterResponse,
} from '@/types/api';

// POST /api/semesters/[id]/activate - Activate semester (ADMIN only)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<SemesterResponse>>> {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const { id } = await params;
    UUIDSchema.parse(id);

    // Validate request body (optional, just to confirm ID)
    const body = await request.json().catch(() => ({}));
    SemesterActivateSchema.parse({ id, ...body });

    const existingSemester = await prisma.semesterAkademik.findUnique({
      where: { id },
    });

    if (!existingSemester) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: ApiErrorCode.NOT_FOUND,
            message: 'Semester not found',
          },
        },
        { status: 404 }
      );
    }

    // Deactivate all other semesters and activate this one
    await prisma.$transaction([
      prisma.semesterAkademik.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      }),
      prisma.semesterAkademik.update({
        where: { id },
        data: { isActive: true },
      }),
    ]);

    const semester = await prisma.semesterAkademik.findUnique({
      where: { id },
    });

    if (!semester) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: ApiErrorCode.INTERNAL_ERROR,
            message: 'Failed to retrieve semester after activation',
          },
        },
        { status: 500 }
      );
    }

    const data: SemesterResponse = {
      id: semester.id,
      name: semester.name,
      year: semester.academicYear,
      startDate: semester.startDate.toISOString(),
      endDate: semester.endDate.toISOString(),
      isActive: semester.isActive,
      status: semester.isActive ? 'AKTIF' : 'ARSIP',
      gradePolicyId: null,
      createdAt: semester.createdAt.toISOString(),
      updatedAt: semester.updatedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AuthError') {
      const authError = error as AuthError;
      return NextResponse.json(
        {
          success: false,
          error: {
            code: authError.code as ApiErrorCode,
            message: authError.message,
          },
        },
        { status: authError.code === 'UNAUTHENTICATED' ? 401 : 403 }
      );
    }

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: ApiErrorCode.VALIDATION_ERROR,
            message: 'Invalid semester ID',
            details: error,
          },
        },
        { status: 400 }
      );
    }

    console.error('POST /api/semesters/[id]/activate error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: ApiErrorCode.INTERNAL_ERROR,
          message: 'Failed to activate semester',
        },
      },
      { status: 500 }
    );
  }
}