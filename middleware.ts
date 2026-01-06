import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Guard /dashboard: require auth_token cookie (set by client in MSW/dev)
export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  if (!url.pathname.startsWith('/dashboard')) return NextResponse.next();

  const token = req.cookies.get('auth_token')?.value;
  if (!token) {
    const signInUrl = req.nextUrl.clone();
    signInUrl.pathname = '/auth/sign-in';
    signInUrl.searchParams.set('next', url.pathname + (url.search || ''));
    return NextResponse.redirect(signInUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
