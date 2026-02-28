import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const role = request.cookies.get('user_role')?.value;
  const { pathname } = request.nextUrl;

  // 1. Jika mencoba akses halaman admin tapi TIDAK ADA token
  if (!token && (pathname.startsWith('/admin-super') || pathname.startsWith('/admin-po'))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Proteksi Role: Admin PO mencoba masuk ke Super Admin
  if (role === 'admin-po' && pathname.startsWith('/admin-super')) {
    return NextResponse.redirect(new URL('/admin-po/dashboard', request.url));
  }

  // 3. Proteksi Role: Super Admin mencoba masuk ke Admin PO
  if (role === 'super-admin' && pathname.startsWith('/admin-po')) {
    return NextResponse.redirect(new URL('/admin-super/dashboard', request.url));
  }

  // 4. Jika sudah login tapi mencoba ke halaman login/register lagi
  if (token && (pathname === '/login' || pathname === '/register')) {
    if (role === 'super-admin') return NextResponse.redirect(new URL('/admin-super/dashboard', request.url));
    if (role === 'admin-po') return NextResponse.redirect(new URL('/admin-po/dashboard', request.url));
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

// Tentukan rute mana saja yang harus diawasi middleware
export const config = {
  matcher: ['/admin-super/:path*', '/admin-po/:path*', '/login', '/register'],
};