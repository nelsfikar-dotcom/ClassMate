import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, classAccessWhere, requireEditorRole, withApiAuth } from '@/lib/api-route';

export async function GET(request: NextRequest) {
  return withApiAuth(async (user) => {
    const search = request.nextUrl.searchParams.get('search')?.trim();
    const rows = await prisma.mataKuliah.findMany({
      where: search ? { OR: [{ code: { contains: search, mode: 'insensitive' } }, { name: { contains: search, mode: 'insensitive' } }] } : undefined,
      include: { kelas: { where: classAccessWhere(user), include: { semester: true, dosenPengampu: { select: { name: true } } } } },
      orderBy: { code: 'asc' },
    });
    return rows.map((row) => ({ ...row, kelasCount: row.kelas.length }));
  });
}

export async function POST(request: NextRequest) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const body = await request.json();
    const code = String(body.code ?? '').trim().toUpperCase();
    const name = String(body.name ?? '').trim();
    const sks = Number(body.sks);
    if (!code || !name || !Number.isInteger(sks) || sks < 1 || sks > 6) throw new ApiRequestError('Kode, nama, dan SKS mata kuliah harus diisi dengan benar.');
    return prisma.mataKuliah.create({ data: { code, name, sks, description: body.description ? String(body.description) : null } });
  }, 201);
}
