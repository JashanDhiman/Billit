import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_ROUTES = ['/login', '/signup'];
const PUBLIC_API = ['/api/invoice/'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_API.some((p) => pathname.startsWith(p)))
    return NextResponse.next();
  const token = request.cookies.get('billit_token')?.value;
  const isPublicRoute = PUBLIC_ROUTES.some((r) => pathname.startsWith(r));
  const isApiRoute = pathname.startsWith('/api/');
  if (isApiRoute && !token)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!token && !isPublicRoute)
    return NextResponse.redirect(new URL('/login', request.url));
  if (token && isPublicRoute)
    return NextResponse.redirect(new URL('/', request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|invoice/).*)'],
};
