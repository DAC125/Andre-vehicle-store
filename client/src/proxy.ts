import { NextResponse, type NextRequest } from 'next/server';

// Primera barrera: sin cookie de sesión, cualquier página de /admin manda al login.
// La validación real del token la hace la API en cada petición (ver lib/admin-api.ts)
export function proxy(request: NextRequest) {
  const isLogin = request.nextUrl.pathname === '/admin/login';
  if (!isLogin && !request.cookies.has('cb_token')) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
