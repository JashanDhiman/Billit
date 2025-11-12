import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signToken, COOKIE_NAME, cookieOptions } from '@/lib/auth';
import { loginSchema } from '@/lib/validations';
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = loginSchema.safeParse(body);
    if (!result.success)
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    const { email, password } = result.data;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    const token = signToken({ userId: user.id, email: user.email });
    const safeUser = {
      id: user.id,
      email: user.email,
      businessName: user.businessName,
      ownerName: user.ownerName,
      upiId: user.upiId,
    };
    const response = NextResponse.json({ user: safeUser });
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
