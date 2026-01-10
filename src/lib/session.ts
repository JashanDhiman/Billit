import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken, COOKIE_NAME } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AuthUser } from '@/types/auth';
export async function getCurrentUser(
  req?: NextRequest
): Promise<AuthUser | null> {
  try {
    let token: string | undefined;
    if (req) {
      token = req.cookies.get(COOKIE_NAME)?.value;
    } else {
      const cs = await cookies();
      token = cs.get(COOKIE_NAME)?.value;
    }
    if (!token) return null;
    const payload = verifyToken(token);
    if (!payload) return null;
    return await prisma.user
      .findUnique({
        where: { id: payload.userId },
        select: {
          id: true,
          email: true,
          businessName: true,
          ownerName: true,
          phone: true,
          address: true,
          gstin: true,
          upiId: true,
          createdAt: true,
        },
      })
      .then((user) =>
        user
          ? {
              ...user,
              createdAt: user.createdAt.toISOString(),
            }
          : null
      );
  } catch {
    return null;
  }
}

export async function requireAuth(req?: NextRequest): Promise<AuthUser> {
  const user = await getCurrentUser(req);
  if (!user)
    throw new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  return user;
}

export async function getServerSession() {
  const user = await getCurrentUser();
  if (!user) return null;
  return { userId: user.id, email: user.email };
}
