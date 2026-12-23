import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireAuth, requireRole, AuthError } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  SemesterUpdateSchema,
  UUIDSchema,
} from '@/lib/validations';
import {
  ApiErrorCode,
  type ApiResponse,
  type SemesterResponse,
} from '@/types/api';

// GET /api/semesters/[id] - Get semester by ID (ADMIN only)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<SemesterResponse>>> {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const { id } = await params;
    UUIDSchema.parse(id);

    const semester = await prisma.semesterAkademik.findUnique({
      where: { id },
      include: {
        _count: {
          select: { kelas: true, gradePolicies: true },
        },
        gradePolicies: {
          include: { scales: true },
        },
      },
    });

    if (!semester) {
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

    // Get associated grade policy if exists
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

    console.error('GET /api/semesters/[id] error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: ApiErrorCode.INTERNAL_ERROR,
          message: 'Failed to fetch semester',
        },
      },
      { status: 500 }
    );
  }
}

// PUT /api/semesters/[id] - Update semester (ADMIN only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<SemesterResponse>>> {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const { id } = await params;
    UUIDSchema.parse(id);

    const body = await request.json();
    const validatedData = SemesterUpdateSchema.parse(body);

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

    // If changing name/year, check for conflicts
    if (validatedData.name || validatedData.year) {
      const newName = validatedData.name || existingSemester.name;
      const newYear = validatedData.year || existingSemester.academicYear;
      const conflict = await prisma.semesterAkademik.findFirst({
        where: {
          name: newName,
          academicYear: newYear,
          NOT: { id },
        },
      });
      if (conflict) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: ApiErrorCode.CONFLICT,
              message: 'Semester with this name and academic year already exists',
            },
          },
          { status: 409 }
        );
      }
    }

    // If setting isActive=true, deactivate all other semesters
    if (validatedData.isActive === true) {
      await prisma.semesterAkademik.updateMany({
        where: { isActive: true, NOT: { id } },
        data: { isActive: false },
      });
    }

    const semester = await prisma.semesterAkademik.update({
      where: { id },
      data: {
        ...(validatedData.name && {
          name: validatedData.name,
          type: validatedData.name.toUpperCase().includes('GANJIL') ? 'GANJIL' : 'GENAP',
        }),
        ...(validatedData.year && { academicYear: validatedData.year }),
        ...(validatedData.startDate && { startDate: new Date(validatedData.startDate) }),
        ...(validatedData.endDate && { endDate: new Date(validatedData.endDate) }),
        ...(validatedData.isActive !== undefined && { isActive: validatedData.isActive }),
      },
    });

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
            message: 'Invalid request body',
            details: error,
          },
        },
        { status: 400 }
      );
    }

    console.error('PUT /api/semesters/[id] error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: ApiErrorCode.INTERNAL_ERROR,
          message: 'Failed to update semester',
        },
      },
      { status: 500 }
    );
  }
}

// DELETE /api/semesters/[id] - Delete semester (ADMIN only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<null>>> {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const { id } = await params;
    UUIDSchema.parse(id);

    const existingSemester = await prisma.semesterAkademik.findUnique({
      where: { id },
      include: {
        _count: {
          select: { kelas: true },
        },
      },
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

    // Check if semester has associated classes
    if (existingSemester._count.kelas > 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: ApiErrorCode.CONFLICT,
            message: 'Cannot delete semester with associated classes',
          },
        },
        { status: 409 }
      );
    }

    await prisma.semesterAkademik.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      data: null,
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

    console.error('DELETE /api/semesters/[id] error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: ApiErrorCode.INTERNAL_ERROR,
          message: 'Failed to delete semester',
        },
      },
      { status: 500 }
    );
  }
}