import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_PREFIXES = ['/dashboard'];
const GUEST_ONLY = ['/login', '/register', '/password-reset'];

export function middleware(req: NextRequest) {
  const token = req.cookies.get('access_token')?.value || req.cookies.get('refresh_token')?.value;
  const { pathname } = req.nextUrl;

  if (PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))) {
    if (!token) {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = '/login';
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (GUEST_ONLY.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (token && !pathname.startsWith('/password-reset/')) {
      const home = req.nextUrl.clone();
      home.pathname = '/';
      return NextResponse.redirect(home);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register', '/password-reset', '/password-reset/:path*'],
};
