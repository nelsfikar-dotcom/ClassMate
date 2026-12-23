import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, classAccessWhere, requireEditorRole, withApiAuth } from '@/lib/api-route';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  return withApiAuth(async (user) => prisma.mataKuliah.findUniqueOrThrow({ where: { id: (await params).id }, include: { kelas: { where: classAccessWhere(user), include: { semester: true } } } }));
}

export async function PATCH(request: NextRequest, { params }: Context) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const { id } = await params;
    const body = await request.json();
    const data: { code?: string; name?: string; sks?: number; description?: string | null } = {};
    if (body.code !== undefined) data.code = String(body.code).trim().toUpperCase();
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.sks !== undefined) {
      const sks = Number(body.sks);
      if (!Number.isInteger(sks) || sks < 1 || sks > 6) throw new ApiRequestError('SKS harus antara 1 dan 6.');
      data.sks = sks;
    }
    if (body.description !== undefined) data.description = body.description ? String(body.description) : null;
    return prisma.mataKuliah.update({ where: { id }, data });
  });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const { id } = await params;
    const classCount = await prisma.kelas.count({ where: { mataKuliahId: id } });
    if (classCount > 0) throw new ApiRequestError('Mata kuliah masih digunakan kelas dan tidak dapat dihapus.', 409);
    return prisma.mataKuliah.delete({ where: { id } });
  });
}
