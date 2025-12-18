import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { profileUpdateSchema } from '@/lib/validations';

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const result = profileUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { businessName, ownerName, phone, address, gstin, upiId } =
      result.data;

    const updatedUser = await prisma.user
      .update({
        where: { id: user.id },
        data: {
          businessName,
          ownerName,
          phone: phone || null,
          address: address || null,
          gstin: gstin || null,
          upiId: upiId || null,
        },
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

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
