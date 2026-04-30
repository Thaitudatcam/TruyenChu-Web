import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;
  
  // ===== CHỈ CHẶN CÁC TRANG NÀY =====
  // Trang cần đăng nhập (không cho người lạ vào)
  const protectedPaths = ['/profile', '/history', '/admin'];
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path));
  
  // Trang login/register (không cho người đã login vào)
  const isAuthPath = pathname === '/login' || pathname === '/register';
  
  // Các trang truyện ai cũng xem được (KHÔNG chặn)
  // /story/... , /, /api/... đều public
  
  // Chưa login mà vào trang cần bảo vệ → chuyển về login
  if (!token && isProtectedPath) {
    const url = new URL('/login', request.url);
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }
  
  // Đã login mà vào login/register → chuyển về trang chủ
  if (token && isAuthPath) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  // Tất cả các trường hợp còn lại đều cho phép (kể cả chưa login)
  return NextResponse.next();
}

export const config = {
  matcher: ['/profile/:path*', '/history/:path*', '/admin/:path*', '/login', '/register'],
};