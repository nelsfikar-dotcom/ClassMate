import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireAuth, requireRole, AuthError } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  SemesterCreateSchema,
  SemesterUpdateSchema,
  SemesterQuerySchema,
} from '@/lib/validations';
import {
  ApiErrorCode,
  type ApiResponse,
  type SemesterResponse,
} from '@/types/api';

// GET /api/semesters - List semesters (ADMIN only)
export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<SemesterResponse[]>>> {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const { searchParams } = new URL(request.url);
    const queryParams = {
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      search: searchParams.get('search') || undefined,
      sortBy: searchParams.get('sortBy') || undefined,
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || undefined,
      status: searchParams.get('status') || undefined,
    };

    const parsedQuery = SemesterQuerySchema.parse(queryParams);
    const { page, limit, search, sortBy, sortOrder, status } = parsedQuery;

    // Build where clause
    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { academicYear: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status) {
      // Map status to isActive for SemesterAkademik
      if (status === 'AKTIF') where.isActive = true;
      else if (status === 'ARSIP') where.isActive = false;
    }

    // Build orderBy
    const orderBy: Record<string, 'asc' | 'desc'> = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.academicYear = 'desc';
      orderBy.name = 'desc';
    }

    const [semesters, total] = await Promise.all([
      prisma.semesterAkademik.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { kelas: true },
          },
        },
      }),
      prisma.semesterAkademik.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    const data: SemesterResponse[] = semesters.map((semester) => ({
      id: semester.id,
      name: semester.name,
      year: semester.academicYear, // Note: Prisma uses academicYear
      startDate: semester.startDate.toISOString(),
      endDate: semester.endDate.toISOString(),
      isActive: semester.isActive,
      status: semester.isActive ? 'AKTIF' : 'ARSIP',
      gradePolicyId: null, // Not directly on SemesterAkademik in Prisma, would need to query GradePolicy
      createdAt: semester.createdAt.toISOString(),
      updatedAt: semester.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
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
            message: 'Invalid query parameters',
            details: error,
          },
        },
        { status: 400 }
      );
    }

    console.error('GET /api/semesters error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: ApiErrorCode.INTERNAL_ERROR,
          message: 'Failed to fetch semesters',
        },
      },
      { status: 500 }
    );
  }
}

// POST /api/semesters - Create semester (ADMIN only)
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<SemesterResponse>>> {
  try {
    const authContext = await getAuthContext();
    const user = requireAuth(authContext);
    requireRole(user, ['ADMIN']);

    const body = await request.json();
    const validatedData = SemesterCreateSchema.parse(body);

    // Check if academic year + type combination already exists
    // We need to derive type from name or accept it
    // For now, assume name contains type (GANJIL/GENAP) or we add type to schema
    // Since schema doesn't have type, we'll check by academicYear and name
    const existing = await prisma.semesterAkademik.findFirst({
      where: {
        academicYear: validatedData.year,
        name: validatedData.name,
      },
    });

    if (existing) {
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

    // If setting isActive=true, deactivate all other semesters
    if (validatedData.isActive) {
      await prisma.semesterAkademik.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });
    }

    const semester = await prisma.semesterAkademik.create({
      data: {
        name: validatedData.name,
        type: validatedData.name.toUpperCase().includes('GANJIL') ? 'GANJIL' : 'GENAP', // Infer from name (case-insensitive)
        academicYear: validatedData.year,
        startDate: new Date(validatedData.startDate),
        endDate: new Date(validatedData.endDate),
        isActive: validatedData.isActive,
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

    return NextResponse.json(
      {
        success: true,
        data,
      },
      { status: 201 }
    );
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

    console.error('POST /api/semesters error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: ApiErrorCode.INTERNAL_ERROR,
          message: 'Failed to create semester',
        },
      },
      { status: 500 }
    );
  }
}