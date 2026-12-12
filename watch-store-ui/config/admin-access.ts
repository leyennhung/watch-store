
/**
 * Cấu hình một mục menu quản trị.
 *
 * adminOnly = true:
 * Chỉ ADMIN được truy cập.
 *
 * permissions:
 * STAFF cần có ít nhất một permission trong danh sách.
 */
export type AdminNavItem = {
  href: string;
  label: string;
  permissions?: string[];
  adminOnly?: boolean;
};

export type AdminNavGroup = {
  group: string | null;
  items: AdminNavItem[];
};

/**
 * Toàn bộ menu và quyền truy cập của từng chức năng.
 *
 * ADMIN: được xem tất cả menu.
 * STAFF: chỉ xem menu có permission phù hợp.
 */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    group: null,
    items: [
      {
        href: '/admin/dashboard',
        label: 'Tổng quan',
        permissions: ['DASHBOARD_READ'],
      },
    ],
  },
  {
    group: 'Sản phẩm & danh mục',
    items: [
      {
        href: '/admin/products',
        label: 'Quản lý sản phẩm',
        permissions: ['PRODUCT_READ'],
      },
      {
        href: '/admin/categories',
        label: 'Quản lý danh mục',
        permissions: ['PRODUCT_READ'],
      },
      {
        href: '/admin/brands',
        label: 'Thương hiệu',
        permissions: ['PRODUCT_READ', 'PRODUCT_MANAGE'],
      },
      {
        href: '/admin/collections',
        label: 'Bộ sưu tập',
        permissions: ['PRODUCT_READ', 'PRODUCT_MANAGE'],
      },
      {
        href: '/admin/movements',
        label: 'Bộ máy đồng hồ',
        permissions: ['PRODUCT_READ', 'PRODUCT_MANAGE'],
      },
    ],
  },
  {
    group: 'Kho & cung ứng',
    items: [
      {
        href: '/admin/inventory',
        label: 'Quản lý kho',
        permissions: ['INVENTORY_READ'],
      },
      {
        href: '/admin/provider',
        label: 'Quản lý nhà cung cấp',
        permissions: ['SUPPLIER_READ'],
      },
    ],
  },
  {
    group: 'Bán hàng',
    items: [
      {
        href: '/admin/orders',
        label: 'Quản lý đơn hàng',
        permissions: ['ORDER_READ', 'ORDER_MANAGE'],
      },
    ],
  },
  {
    group: 'Khách hàng & hỗ trợ',
    items: [
      {
        href: '/admin/customers',
        label: 'Khách hàng',
        permissions: ['CUSTOMER_READ', 'CUSTOMER_MANAGE'],
      },
      {
        href: '/admin/consultants',
        label: 'Trò chuyện',
        permissions: ['CUSTOMER_SUPPORT', 'CUSTOMER_SUPPORT_MANAGE'],
      },
    ],
  },
  // {
  //   group: 'Marketing & nội dung',
  //   items: [
  //     {
  //       href: '/admin/promotions',
  //       label: 'Quản lý khuyến mãi',
  //       permissions: ['PROMOTION_READ', 'PROMOTION_MANAGE'],
  //     },
  //     {
  //       href: '/admin/banner',
  //       label: 'Quản lý banner',
  //       adminOnly: true,
  //     },
  //   ],
  // },
  {
    group: 'Báo cáo & thống kê',
    items: [
      {
        href: '/admin/reports',
        label: 'Báo cáo doanh thu',
        adminOnly: true,
      },
    ],
  },
  {
    group: 'Quản trị hệ thống',
    items: [
      {
        href: '/admin/staff',
        label: 'Quản lý nhân viên',
        adminOnly: true,
      },
    ],
  },
];

/**
 * Những route cần permission riêng, không kế thừa permission
 * từ menu cha.
 *
 * :id đại diện cho một đoạn path động.
 *
 * Điều chỉnh các route này theo cấu trúc URL thực tế của dự án.
 */
type AdminRouteRule = {
  path: string;
  permissions: string[];
  adminOnly?: boolean;
};

const ADMIN_ROUTE_RULES: AdminRouteRule[] = [
  {
    path: '/admin/products/new',
    permissions: ['PRODUCT_MANAGE'],
  },
  {
    path: '/admin/products/:id/edit',
    permissions: ['PRODUCT_MANAGE'],
  },
  {
    path: '/admin/categories/create',
    permissions: ['PRODUCT_MANAGE'],
  },
  {
    path: '/admin/categories/:id/edit',
    permissions: ['PRODUCT_MANAGE'],
  },
  {
    path: '/admin/orders/:id/process',
    permissions: ['ORDER_MANAGE'],
  },
  {
    path: '/admin/promotions/create',
    permissions: ['PROMOTION_MANAGE'],
  },
  {
    path: '/admin/promotions/:id/edit',
    permissions: ['PROMOTION_MANAGE'],
  },
];

/**
 * Chuẩn hóa pathname.
 * Ví dụ: /admin/products/ -> /admin/products
 */
function normalizePath(pathname: string): string {
  return pathname.split('?')[0].replace(/\/+$/, '') || '/';
}

/**
 * Kiểm tra pathname có khớp route pattern hay không.
 *
 * Ví dụ:
 * /admin/products/123/edit
 * khớp với /admin/products/:id/edit
 */
function matchesRoutePattern(
  pathname: string,
  pattern: string,
): boolean {
  const pathSegments = normalizePath(pathname).split('/');
  const patternSegments = normalizePath(pattern).split('/');

  if (pathSegments.length !== patternSegments.length) {
    return false;
  }

  return patternSegments.every((segment, index) => {
    return segment.startsWith(':') || segment === pathSegments[index];
  });
}

/**
 * Tìm rule riêng cho route.
 * Ưu tiên rule riêng trước menu cha.
 */
function findRouteRule(
  pathname: string,
): AdminRouteRule | undefined {
  return ADMIN_ROUTE_RULES.find((rule) =>
    matchesRoutePattern(pathname, rule.path),
  );
}

/**
 * Tìm cấu hình menu gần nhất.
 *
 * Ví dụ:
 * /admin/products/123 -> /admin/products
 */
function findRoute(pathname: string): AdminNavItem | undefined {
  const normalizedPath = normalizePath(pathname);

  const allItems = ADMIN_NAV.flatMap((group) => group.items);

  return allItems
    .filter((item) => {
      return (
        normalizedPath === item.href ||
        normalizedPath.startsWith(`${item.href}/`)
      );
    })
    .sort((a, b) => b.href.length - a.href.length)[0];
}

/**
 * Lấy danh sách permission cần thiết của route.
 *
 * Ưu tiên ADMIN_ROUTE_RULES.
 * Nếu không có rule riêng thì lấy permission từ menu cha.
 */
export function getRequiredPermissions(
  pathname: string,
): string[] {
  const normalizedPath = normalizePath(pathname);

  const routeRule = findRouteRule(normalizedPath);

  if (routeRule) {
    return routeRule.permissions;
  }

  const route = findRoute(normalizedPath);

  if (!route || route.adminOnly) {
    return [];
  }

  return route.permissions ?? [];
}

/**
 * Kiểm tra một route có được truy cập hay không.
 *
 * ADMIN:
 * Được truy cập tất cả route thuộc /admin.
 *
 * STAFF:
 * Phải có permission phù hợp.
 *
 * CUSTOMER:
 * Không được truy cập khu vực quản trị.
 *
 * Route chưa khai báo:
 * Mặc định từ chối.
 */
export function canAccessAdminRoute(
  pathname: string,
  roles: string[],
  permissions: string[],
): boolean {
  const normalizedPath = normalizePath(pathname);

  // Chỉ xử lý route thuộc /admin.
  if (
    normalizedPath !== '/admin' &&
    !normalizedPath.startsWith('/admin/')
  ) {
    return false;
  }

  // ADMIN có toàn quyền.
  if (roles.includes('ADMIN')) {
    return true;
  }

  // Chỉ STAFF mới được xét permission.
  if (!roles.includes('STAFF')) {
    return false;
  }

  // Route gốc /admin được phép để xử lý điều hướng.
  if (normalizedPath === '/admin') {
    return true;
  }

  // Kiểm tra rule riêng trước.
  const routeRule = findRouteRule(normalizedPath);

  if (routeRule) {
    if (routeRule.adminOnly) {
      return false;
    }

    const permissionSet = new Set(permissions);

    return routeRule.permissions.some((permission) =>
      permissionSet.has(permission),
    );
  }

  // Kiểm tra cấu hình menu.
  const route = findRoute(normalizedPath);

  if (!route || route.adminOnly) {
    return false;
  }

  const requiredPermissions = route.permissions ?? [];

  if (requiredPermissions.length === 0) {
    return false;
  }

  const permissionSet = new Set(permissions);

  return requiredPermissions.some((permission) =>
    permissionSet.has(permission),
  );
}

/**
 * Lọc menu theo role và permission.
 */
export function filterAdminNav(
  roles: string[],
  permissions: string[],
): AdminNavGroup[] {
  const isAdmin = roles.includes('ADMIN');
  const isStaff = roles.includes('STAFF');

  // CUSTOMER và các role khác không có menu admin.
  if (!isAdmin && !isStaff) {
    return [];
  }

  const permissionSet = new Set(permissions);

  return ADMIN_NAV
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        // ADMIN thấy toàn bộ menu.
        if (isAdmin) {
          return true;
        }

        // STAFF không được thấy menu ADMIN-only.
        if (item.adminOnly) {
          return false;
        }

        const requiredPermissions = item.permissions ?? [];

        if (requiredPermissions.length === 0) {
          return false;
        }

        return requiredPermissions.some((permission) =>
          permissionSet.has(permission),
        );
      }),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * Tìm trang đầu tiên user có quyền truy cập.
 *
 * Nếu STAFF không có permission nào:
 * Chuyển đến /unauthorized, tránh quay về /login.
 */
export function getAdminHomePath(
  roles: string[],
  permissions: string[],
): string {
  if (roles.includes('ADMIN')) {
    return '/admin/dashboard';
  }

  if (!roles.includes('STAFF')) {
    return '/unauthorized';
  }

  const nav = filterAdminNav(roles, permissions);

  return nav[0]?.items[0]?.href ?? '/unauthorized';
}
