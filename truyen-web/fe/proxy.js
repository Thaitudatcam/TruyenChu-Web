import { NextResponse } from 'next/server';

export function proxy(request) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;
  
  // Danh sách trang cần đăng nhập
  const protectedPaths = ['/profile', '/history', '/admin'];
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path));
  
  // Trang login/register không cần đăng nhập
  const isAuthPath = pathname === '/login' || pathname === '/register';
  
  // Nếu chưa đăng nhập và vào trang cần bảo vệ -> chuyển về login
  if (!token && isProtectedPath) {
    const url = new URL('/login', request.url);
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }
  
  // Nếu đã đăng nhập và vào login/register -> chuyển về trang chủ
  if (token && isAuthPath) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/profile/:path*', '/history/:path*', '/admin/:path*', '/login', '/register'],
};