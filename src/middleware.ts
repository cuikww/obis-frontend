import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  // Ambil role dan pastikan lowercase untuk perbandingan yang aman
  const role = request.cookies.get('user_role')?.value?.toLowerCase();
  const { pathname } = request.nextUrl;

  // 1. Proteksi Umum: Jika akses halaman admin tanpa token
  if (!token && (pathname.startsWith('/admin-super') || pathname.startsWith('/admin-po'))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Proteksi Role: Customer mencoba masuk ke dashboard admin manapun
  const isAdminPath = pathname.startsWith('/admin-super') || pathname.startsWith('/admin-po');
  const isAuthorizedAdmin = role === 'super-admin' || role === 'admin-po';

  if (isAdminPath && !isAuthorizedAdmin) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 3. Cross-Admin Protection: Admin PO ke Super Admin
  if (role === 'admin-po' && pathname.startsWith('/admin-super')) {
    return NextResponse.redirect(new URL('/admin-po/dashboard', request.url));
  }

  // 4. Cross-Admin Protection: Super Admin ke Admin PO
  if (role === 'super-admin' && pathname.startsWith('/admin-po')) {
    return NextResponse.redirect(new URL('/admin-super/dashboard', request.url));
  }

  // 5. Login/Register Access: Redirect user yang sudah login
  if (token && (pathname === '/login' || pathname === '/register')) {
    if (role === 'super-admin') return NextResponse.redirect(new URL('/admin-super/dashboard', request.url));
    if (role === 'admin-po') return NextResponse.redirect(new URL('/admin-po/dashboard', request.url));
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin-super/:path*', '/admin-po/:path*', '/login', '/register'],
};