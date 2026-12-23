import { connection, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { getAuthContext, requireAuth, AuthError, type UserWithRole } from './auth';
import { prisma } from './prisma';

export class ApiRequestError extends Error {
  constructor(message: string, public status = 400) { super(message); this.name = 'ApiRequestError'; }
}

export async function requireClassAccess(user: UserWithRole, kelasId: string) {
  if (user.role === 'ADMIN') return;
  const ownership = await prisma.kelasOwnership.findFirst({ where: { kelasId, userId: user.id } });
  if (!ownership) throw new ApiRequestError('Anda tidak memiliki akses ke kelas ini.', 403);
}

export function classAccessWhere(user: UserWithRole) {
  return user.role === 'ADMIN' ? {} : { ownerships: { some: { userId: user.id } } };
}

export function requireEditorRole(user: UserWithRole) {
  if (user.role === 'DOSEN') throw new ApiRequestError('Akun dosen hanya dapat melihat data.');
}

export async function withApiAuth<T>(
  action: (user: UserWithRole) => Promise<T>,
  successStatus = 200
) {
  await connection();
  try {
    const user = requireAuth(await getAuthContext());
    const data = await action(user);
    return NextResponse.json({ success: true, data }, { status: successStatus });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    if (error instanceof AuthError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.code === 'UNAUTHENTICATED' ? 401 : 403 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ success: false, error: 'Data dengan kode atau identitas tersebut sudah terdaftar.' }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return NextResponse.json({ success: false, error: 'Data tidak ditemukan.' }, { status: 404 });
    }
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    console.error('API request failed:', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan saat memproses data.' }, { status: 500 });
  }
}
