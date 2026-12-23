import { connection, NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireAuth, AuthError } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  ApiErrorCode,
  type ApiResponse,
  type SemesterResponse,
} from '@/types/api';

// GET /api/semesters/active - Get active semester (All authenticated users)
export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<SemesterResponse | null>>> {
  await connection();
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext); // Any authenticated user

    const semester = await prisma.semesterAkademik.findFirst({
      where: { isActive: true },
      include: {
        gradePolicies: {
          select: { id: true },
          take: 1,
        },
      },
    });

    if (!semester) {
      return NextResponse.json({
        success: true,
        data: null,
      });
    }

    const gradePolicyId = semester.gradePolicies.length > 0 ? semester.gradePolicies[0].id : null;

    const data: SemesterResponse = {
      id: semester.id,
      name: semester.name,
      year: semester.academicYear,
      startDate: semester.startDate.toISOString(),
      endDate: semester.endDate.toISOString(),
      isActive: semester.isActive,
      status: semester.isActive ? 'AKTIF' : 'ARSIP',
      gradePolicyId,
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

    console.error('GET /api/semesters/active error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: ApiErrorCode.INTERNAL_ERROR,
          message: 'Failed to fetch active semester',
        },
      },
      { status: 500 }
    );
  }
}
