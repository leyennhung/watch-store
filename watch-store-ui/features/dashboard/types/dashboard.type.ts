import type { OrderStatus } from '@/features/orders/types/order.type';
import type { PaymentMethod } from '@/features/payment/types/payment.type';
import type { ProductStatus } from '@/features/products/types/product.type';

export interface DashboardDateRange {
  from: string;
  to: string;
}

export interface DashboardOverview extends DashboardDateRange {
  asOfDate: string;
  summary: {
    ordersToday: number;
    ordersYesterday: number;
    ordersChange: number;
    pendingOrders: number;
    totalProducts: number;
    totalVariants: number;
    availableStock: number;
    stockAlertCount: number;
  };
  orderTrend: Array<{ date: string; newOrders: number; completedOrders: number }>;
  orderStatuses: Array<{ status: OrderStatus; count: number }>;
  workQueue: {
    awaitingConfirmation: number;
    awaitingDispatch: number;
    pendingReceipts: number;
    refundsToHandle: number;
  };
  topProducts: Array<{
    variantId: number;
    productName: string;
    productSlug: string;
    sku: string;
    quantitySold: number;
    imageUrl: string | null;
  }>;
  stockAlerts: Array<{
    variantId: number;
    productName: string;
    sku: string;
    stockQuantity: number;
    reservedQuantity: number;
    availableQuantity: number;
    minStock: number;
    status: 'OUT' | 'LOW';
  }>;
  recentOrders: Array<{
    orderId: string;
    orderCode: string;
    customerName: string | null;
    createdAt: string;
    paymentMethod: PaymentMethod;
    status: OrderStatus;
  }>;
  latestProducts: Array<{
    productId: number;
    productName: string;
    productSlug: string;
    createdAt: string;
    status: ProductStatus;
    brandName: string;
    imageUrl: string | null;
  }>;
}
