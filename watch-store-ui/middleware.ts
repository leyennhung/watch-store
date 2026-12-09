import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Giải mã JWT Payload trên Server Edge runtime không cần thư viện ngoài
 */
function decodeJwtPayload(token: string): {
  sub?: string;
  roles?: string[];
  permissions?: string[];
  exp?: number;
} | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

// Bảng kiểm tra quyền chi tiết cho các route quản trị
const ROUTE_PERMISSIONS: Record<string, string[]> = {
  '/admin/products/new': ['PRODUCT_MANAGE'],
  '/admin/categories/create': ['PRODUCT_MANAGE'],
  '/admin/inventory': ['INVENTORY_READ', 'INVENTORY_MANAGE'],
  '/admin/orders': ['ORDER_READ', 'ORDER_MANAGE'],
  '/admin/collections': ['PRODUCT_READ', 'PRODUCT_MANAGE'],
  '/admin/brands': ['PRODUCT_READ', 'PRODUCT_MANAGE'],
  '/admin/movements': ['PRODUCT_READ', 'PRODUCT_MANAGE'],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get('access_token')?.value;
  const refreshToken = request.cookies.get('refresh_token')?.value;

  const payload = accessToken ? decodeJwtPayload(accessToken) : null;
  const isTokenExpired = payload?.exp ? payload.exp * 1000 < Date.now() : true;
  const isAuthenticated = !!accessToken && !isTokenExpired;

  // 1. KIỂM TRA CÁC ROUTE QUẢN TRỊ (/admin/...)
  if (pathname.startsWith('/admin')) {
    // Chưa đăng nhập (không có access token hợp lệ và không có refresh token)
    if (!accessToken && !refreshToken) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Access token hết hạn cần refresh hoặc đăng nhập lại.
    if (isTokenExpired) {
      if (refreshToken) {
        const refreshUrl = new URL('/session/refresh', request.url);
        refreshUrl.searchParams.set(
          'next',
          pathname + request.nextUrl.search,
        );
        return NextResponse.redirect(refreshUrl);
      }

      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('expired', '1');
      loginUrl.searchParams.set('next', pathname + request.nextUrl.search);
      return NextResponse.redirect(loginUrl);
    }

    // Nếu token hoàn toàn không hợp lệ
    if (!payload) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('expired', '1');
      return NextResponse.redirect(loginUrl);
    }

    const roles = payload.roles ?? [];
    const permissions = payload.permissions ?? [];

    const isAdmin = roles.includes('ADMIN');
    const isStaff = roles.includes('STAFF');

    // Khách hàng hoặc tài khoản không có quyền quản trị
    if (!isAdmin && !isStaff) {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }

    // Nếu là STAFF: kiểm tra quyền chi tiết (ADMIN luôn có full quyền)
    if (isStaff && !isAdmin) {
      // Các trang chỉ dành riêng cho Admin tối cao
      if (
        pathname.startsWith('/admin/staff') ||
        pathname.startsWith('/admin/roles') ||
        pathname.startsWith('/admin/banner')
      ) {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }

      // Kiểm tra permissions yêu cầu
      for (const [routePrefix, requiredPerms] of Object.entries(ROUTE_PERMISSIONS)) {
        if (pathname.startsWith(routePrefix)) {
          const hasPerm = requiredPerms.some((p) => permissions.includes(p));
          if (!hasPerm) {
            return NextResponse.redirect(new URL('/unauthorized', request.url));
          }
        }
      }
    }

    return NextResponse.next();
  }

  // 2. NẾU ĐÃ ĐĂNG NHẬP MÀ TRUY CẬP /login HOẶC /register
  if (pathname === '/login' || pathname === '/register') {
    const hasAuthUser = !!request.cookies.get('auth_user')?.value;

    // Logout cũ chỉ xóa cookie phía client, không xóa được token HttpOnly.
    // Cho phép mở form và dọn các token còn sót thay vì chuyển ngược về trang chủ.
    if (!isAuthenticated || !payload || !hasAuthUser) {
      const response = NextResponse.next();
      response.cookies.set('access_token', '', { path: '/', maxAge: 0 });
      response.cookies.set('refresh_token', '', { path: '/', maxAge: 0 });
      if (hasAuthUser) {
        response.cookies.set('auth_user', '', { path: '/', maxAge: 0 });
      }
      return response;
    }

    const roles = payload.roles ?? [];
    if (roles.includes('ADMIN') || roles.includes('STAFF')) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/login',
    '/register',
  ],
};

