import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, requireClassAccess, requireEditorRole, withApiAuth } from '@/lib/api-route';

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  return withApiAuth(async (user) => {
    const { id } = await params;
    await requireClassAccess(user, id);
    requireEditorRole(user);
    const body = await request.json();
    const data: Record<string, unknown> = {};
    if (body.code !== undefined) data.code = String(body.code).trim().toUpperCase();
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.capacity !== undefined) {
      const capacity = Number(body.capacity);
      if (!Number.isInteger(capacity) || capacity < 1) throw new ApiRequestError('Kapasitas harus berupa angka positif.');
      data.capacity = capacity;
    }
    if (body.status !== undefined) {
      if (!['AKADEMIK', 'ARSIP', 'PERSIAPAN'].includes(body.status)) throw new ApiRequestError('Status kelas tidak valid.');
      data.status = body.status;
    }
    return prisma.kelas.update({ where: { id }, data, include: { mataKuliah: true, semester: true } });
  });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  return withApiAuth(async (user) => {
    const { id } = await params;
    await requireClassAccess(user, id);
    requireEditorRole(user);
    const row = await prisma.kelas.findUnique({ where: { id }, select: { id: true } });
    if (!row) throw new ApiRequestError('Kelas tidak ditemukan.', 404);
    return prisma.kelas.update({ where: { id }, data: { status: 'ARSIP' } });
  });
}
