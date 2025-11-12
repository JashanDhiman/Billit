import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signToken, COOKIE_NAME, cookieOptions } from '@/lib/auth';
import { signupSchema } from '@/lib/validations';
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = signupSchema.safeParse(body);
    if (!result.success)
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    const { email, password, businessName, ownerName, phone } = result.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing)
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        businessName,
        ownerName,
        phone: phone || null,
      },
      select: {
        id: true,
        email: true,
        businessName: true,
        ownerName: true,
        upiId: true,
      },
    });
    const token = signToken({ userId: user.id, email: user.email });
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(COOKIE_NAME, token, cookieOptions);
    return response;
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
