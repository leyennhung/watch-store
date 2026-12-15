'use client';

import { useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import type { OrderStatus } from '../types/order.type';
import { ORDER_STATUS_TABS } from '../utils/order-status';

import OrderCard from './OrderCard';
import OrderPagination from './OrderPagination';
import { OrderLoading, OrderError, OrderEmpty } from './OrderState';

const PAGE_SIZE = 10;

type Props = {
  userId: string;
  embedded?: boolean;
};

export default function OrderListView({ userId, embedded = false }: Props) {
  const Heading = embedded ? 'h2' : 'h1';
  const [status, setStatus] = useState<OrderStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(0);

  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useOrders(userId, {
    page,
    size: PAGE_SIZE,
    status: status === 'ALL' ? undefined : status,
  });

  // Đổi bộ lọc và quay về trang đầu tiên.
  function handleStatusChange(value: OrderStatus | 'ALL') {
    setStatus(value);
    setPage(0);
  }

  // Chuyển trang danh sách.
  function handlePageChange(nextPage: number) {
    setPage(nextPage);
  }

  const orders = data?.data ?? [];

  return (
    <section className="min-w-0">
      {/* Tiêu đề */}
      <div className="mb-6">
        <Heading className="text-2xl font-semibold text-gray-900">
          Đơn hàng của tôi
        </Heading>

        <p className="mt-2 text-sm text-gray-500">
          Theo dõi và quản lý các đơn hàng của bạn.
        </p>
      </div>

      {/* Bộ lọc trạng thái */}
      <div className="mb-5 overflow-x-auto border-b border-gray-200 bg-white">
        <div className="flex min-w-max">
          {ORDER_STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-pressed={status === tab.value}
              onClick={() => handleStatusChange(tab.value)}
              className={`whitespace-nowrap border-b-2 px-4 py-3.5 text-sm font-medium transition-colors
                ${status === tab.value
                  ? 'border-[#9a7b3c] text-[#9a7b3c]'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tổng số đơn hàng */}
      {data && (
        <div className="mb-4 flex items-center justify-between text-sm text-gray-500">
          <span>{data.totalElements} đơn hàng</span>

          {isFetching && <span>Đang cập nhật...</span>}
        </div>
      )}

      {/* Các trạng thái dữ liệu */}
      {isLoading ? (
        <OrderLoading />
      ) : isError ? (
        <OrderError onRetry={() => void refetch()} />
      ) : orders.length === 0 ? (
        <div>
          <OrderEmpty filtered={status !== 'ALL'} />

          {page > 0 && (
            <button
              type="button"
              onClick={() => setPage(0)}
              className="mt-4 text-sm font-medium text-[#9a7b3c]"
            >
              Quay về trang đầu
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.orderId} order={order} />
          ))}
        </div>
      )}

      {/* Phân trang */}
      {data && (
        <OrderPagination
          page={data.page}
          size={data.size}
          totalElements={data.totalElements}
          onPageChange={handlePageChange}
        />
      )}
    </section>
  );
}