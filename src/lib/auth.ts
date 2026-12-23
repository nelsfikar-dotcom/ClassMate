import { createSupabaseServerClient } from './supabase-server';
import { prisma } from './prisma';
import { UserRole } from '@prisma/client';

export interface AuthContext {
  user: UserWithRole | null;
  supabaseUser: SupabaseUser | null;
  isAuthenticated: boolean;
}

export interface SupabaseUser {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    [key: string]: unknown;
  };
  app_metadata: {
    role?: string;
    [key: string]: unknown;
  };
}

export interface UserWithRole {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  initials: string;
  avatar?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class AuthError extends Error {
  constructor(
    public code: 'UNAUTHENTICATED' | 'FORBIDDEN' | 'INVALID_TOKEN',
    message: string
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export async function getAuthContext(): Promise<AuthContext> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user: supabaseUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !supabaseUser) {
    return { user: null, supabaseUser: null, isAuthenticated: false };
  }

  // Sync or fetch Prisma User
  let dbUser = await prisma.user.findUnique({
    where: { id: supabaseUser.id },
  });

  if (!dbUser) {
    // First login - create Prisma User
    dbUser = await prisma.user.create({
      data: {
        id: supabaseUser.id, // Supabase UUID — no CUID
        email: supabaseUser.email!,
        name: supabaseUser.user_metadata?.full_name || supabaseUser.email!,
        role: 'ASISTEN_DOSEN', // Default role
        initials: getInitials(supabaseUser.user_metadata?.full_name || supabaseUser.email!),
      },
    });
  }

  return {
    user: {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
      initials: dbUser.initials,
      avatar: dbUser.avatar,
      createdAt: dbUser.createdAt,
      updatedAt: dbUser.updatedAt,
    },
    supabaseUser: {
      id: supabaseUser.id,
      email: supabaseUser.email!,
      user_metadata: supabaseUser.user_metadata,
      app_metadata: supabaseUser.app_metadata,
    },
    isAuthenticated: true,
  };
}

export function requireAuth(context: AuthContext): UserWithRole {
  if (!context.isAuthenticated || !context.user) {
    throw new AuthError('UNAUTHENTICATED', 'Authentication required');
  }
  return context.user;
}

export function requireRole(
  user: UserWithRole,
  allowedRoles: UserRole[]
): void {
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError('FORBIDDEN', 'Insufficient permissions');
  }
}

export async function requireOwnership(
  userId: string,
  kelasId: string,
  requiredRoles: ('PEMILIK' | 'ASISTEN')[] = ['PEMILIK', 'ASISTEN']
): Promise<boolean> {
  const ownership = await prisma.kelasOwnership.findFirst({
    where: {
      kelasId,
      userId,
      role: { in: requiredRoles },
    },
  });
  return Boolean(ownership);
}

export async function checkKelasAccess(
  userId: string,
  kelasId: string,
  userRole: UserRole
): Promise<{ hasAccess: boolean; isOwner: boolean; isAssistant: boolean }> {
  if (userRole === 'ADMIN') {
    return { hasAccess: true, isOwner: false, isAssistant: false };
  }

  const ownership = await prisma.kelasOwnership.findFirst({
    where: {
      kelasId,
      userId,
    },
  });

  if (!ownership) {
    return { hasAccess: false, isOwner: false, isAssistant: false };
  }

  return {
    hasAccess: true,
    isOwner: ownership.role === 'PEMILIK',
    isAssistant: ownership.role === 'ASISTEN',
  };
}

export function isAdmin(user: UserWithRole | null): boolean {
  return user?.role === 'ADMIN';
}

export function isDosen(user: UserWithRole | null): boolean {
  return user?.role === 'DOSEN';
}

export function isAsistenDosen(user: UserWithRole | null): boolean {
  return user?.role === 'ASISTEN_DOSEN';
}