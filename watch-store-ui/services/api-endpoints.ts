// Khai báo endpoint tập trung

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },

  USERS: {
    ME: '/users/me',
    PROFILE: '/users/profile',
  },

  PRODUCTS: {
    LIST: '/products',
    DETAIL: (id: number | string) => `/products/${id}`,
  },

  ADMIN: {
    PRODUCTS: '/admin/products',
    ORDERS: '/admin/orders',
    CUSTOMERS: '/admin/customers',
  },
} as const;

// const products = await http.get<Product[]>(
//   API_ENDPOINTS.PRODUCTS.LIST,
// );