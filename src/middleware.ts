import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  // Ambil role dan pastikan lowercase
  const role = request.cookies.get('user_role')?.value?.toLowerCase();
  const { pathname } = request.nextUrl;

  // 1. Proteksi Umum: Jika akses halaman admin tanpa token
  if (!token && (pathname.startsWith('/admin-super') || pathname.startsWith('/admin-po'))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Proteksi Akses Halaman Login/Register bagi yang SUDAH login
  if (token && (pathname === '/login' || pathname === '/register')) {
    if (role === 'super-admin') {
      return NextResponse.redirect(new URL('/admin-super/dashboard', request.url));
    }
    if (role === 'admin-po') {
      return NextResponse.redirect(new URL('/admin-po/dashboard', request.url));
    }
    // Jika customer, arahkan ke beranda
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 3. Proteksi Role Khusus Admin
  if (token && role) {
    const isAdminPoPath = pathname.startsWith('/admin-po');
    const isSuperAdminPath = pathname.startsWith('/admin-super');

    // Customer mencoba masuk admin
    if (role === 'customer' && (isAdminPoPath || isSuperAdminPath)) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    // Admin PO mencoba masuk Super Admin
    if (role === 'admin-po' && isSuperAdminPath) {
      return NextResponse.redirect(new URL('/admin-po/dashboard', request.url));
    }

    // Super Admin mencoba masuk Admin PO
    if (role === 'super-admin' && isAdminPoPath) {
      return NextResponse.redirect(new URL('/admin-super/dashboard', request.url));
    }
  }

  // Jika tidak ada masalah, biarkan jalan terus
  return NextResponse.next();
}

export const config = {
  // Terapkan middleware ini pada route berikut
  matcher: ['/admin-super/:path*', '/admin-po/:path*', '/login', '/register'],
};