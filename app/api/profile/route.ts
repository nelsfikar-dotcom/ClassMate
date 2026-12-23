import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, withApiAuth } from '@/lib/api-route';

export async function GET() {
  return withApiAuth(async (user) => {
    const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { id: true, name: true, email: true, role: true, preferences: true } });
    const preferences = row.preferences as Record<string, unknown>;
    const gradeRange = (preferences.gradeRange ?? { min: 0, max: 100 }) as { min?: number; max?: number };
    return { ...row, preferences: undefined, gradeRange: { min: gradeRange.min ?? 0, max: gradeRange.max ?? 100 } };
  });
}

export async function PATCH(request: NextRequest) {
  return withApiAuth(async (user) => {
    const body = await request.json();
    const min = Number(body.minScore);
    const max = Number(body.maxScore);
    const name = body.name === undefined ? undefined : String(body.name).trim();
    if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max || min < 0 || max > 1000) throw new ApiRequestError('Rentang nilai harus valid dan nilai minimum lebih kecil dari maksimum.');
    if (name !== undefined && name.length < 2) throw new ApiRequestError('Nama pengguna minimal 2 karakter.');
    const existing = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { preferences: true } });
    const preferences = existing.preferences as Record<string, unknown>;
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(name !== undefined ? { name, initials: name.split(/\s+/).map((part) => part[0]).join('').toUpperCase().slice(0, 2) } : {}),
        preferences: { ...preferences, gradeRange: { min, max } },
      },
      select: { id: true, name: true, email: true, role: true },
    });
    return { ...updated, gradeRange: { min, max } };
  });
}
