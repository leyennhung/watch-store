// Khai báo endpoint tập trung

export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
  },

  products: {
    list: "/products",
    detail: (id: string | number) => `/products/${id}`,
    create: "/products",
    update: (id: string | number) => `/products/${id}`,
    delete: (id: string | number) => `/products/${id}`,
  },

  categories: {
    list: "/categories",
    detail: (id: string | number) => `/categories/${id}`,
  },

  cart: {
    current: "/cart",
    items: "/cart/items",
  },

  orders: {
    list: "/orders",
    detail: (id: string | number) => `/orders/${id}`,
    create: "/orders",
  },
} as const;
