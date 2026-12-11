'use client';

import { useState } from 'react';

import { useConversationHistory, useCustomerContext } from '@/features/chat/hooks/useSupportConversation';
import { formatRelative, STATUS_LABEL, TOPIC_LABEL } from '@/features/chat/utils/chat-format';
import type { ChatHistoryEntry, Conversation } from '@/features/chat/types/chat.type';
import { ADMIN_ORDER_STATUS } from '@/features/orders/utils/admin-order-status';
import type { OrderStatus } from '@/features/orders/types/order.type';

const ACTION_LABEL: Record<string, string> = {
  CLAIM: 'Tiếp nhận',
  ASSIGN: 'Phân công',
  TRANSFER: 'Chuyển giao',
  RELEASE: 'Trả về hàng chờ',
  AUTO_RETURN: 'Tự động trả về hàng chờ',
};

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });

function describe(entry: ChatHistoryEntry): string {
  if (entry.kind === 'STATUS') {
    const to = entry.toStatus ? STATUS_LABEL[entry.toStatus] : '';
    return entry.fromStatus ? `${STATUS_LABEL[entry.fromStatus]} → ${to}` : `Tạo hội thoại (${to})`;
  }
  const action = ACTION_LABEL[entry.action ?? ''] ?? entry.action ?? '';
  const target = entry.newStaff?.displayName ? ` → ${entry.newStaff.displayName}` : '';
  return `${action}${target}`;
}

/**
 * Thông tin khách hàng phục vụ hỗ trợ và lịch sử xử lý.
 * Đơn hàng chỉ hiển thị khi backend cho phép (ORDER_READ/ORDER_MANAGE hoặc ADMIN).
 */
export default function CustomerContextPane({ userId, conversation }: { userId: string; conversation: Conversation }) {
  const contextQuery = useCustomerContext(userId, conversation.id);
  const [showHistory, setShowHistory] = useState(false);
  const historyQuery = useConversationHistory(userId, conversation.id, showHistory);
  const customer = contextQuery.data;

  return (
    <aside className="min-h-0 flex-1 space-y-2.5 overflow-y-auto bg-[#fbf8f2] p-2.5 text-xs leading-snug [overflow-wrap:anywhere]" aria-label="Thông tin khách hàng">
      <section className="min-w-0 rounded-xl border border-stone-200/80 bg-white p-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Khách hàng</h3>
        {contextQuery.isLoading && <div className="mt-2 h-16 animate-pulse rounded bg-stone-100" />}
        {contextQuery.isError && <p className="mt-2 text-red-600">Không tải được thông tin khách hàng.</p>}
        {customer && (
          <dl className="mt-2 space-y-1 text-stone-700">
            <div><dt className="sr-only">Họ tên</dt><dd className="text-sm font-semibold text-[#0f1f3d]">{customer.fullName || '—'}</dd></div>
            <div><dt className="sr-only">Email</dt><dd className="text-stone-600">{customer.email}</dd></div>
            <div><dt className="inline text-stone-500">Điện thoại: </dt><dd className="inline">{customer.phone || '—'}</dd></div>
            {customer.memberSince && (
              <div><dt className="inline text-stone-500">Thành viên từ: </dt><dd className="inline">{new Date(customer.memberSince).toLocaleDateString('vi-VN')}</dd></div>
            )}
          </dl>
        )}
      </section>

      <section className="min-w-0 rounded-xl border border-stone-200/80 bg-white p-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Ngữ cảnh</h3>
        <ul className="mt-2 space-y-1 text-stone-700">
          {conversation.topic && <li>Chủ đề: {TOPIC_LABEL[conversation.topic]}</li>}
          {conversation.relatedOrder && <li>Đơn hàng: <span className="font-semibold">{conversation.relatedOrder.orderCode}</span></li>}
          {conversation.relatedProduct && <li>Sản phẩm: {conversation.relatedProduct.name}</li>}
          <li>Phụ trách: {conversation.assignee?.displayName ?? 'Chưa có'}</li>
        </ul>
      </section>

      {customer?.ordersVisible && (
        <section className="min-w-0 rounded-xl border border-stone-200/80 bg-white p-3">
          <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
            Đơn hàng gần đây {customer.orderCount !== undefined && `(${customer.orderCount})`}
          </h3>
          {(customer.recentOrders ?? []).length === 0 && <p className="mt-2 text-stone-500">Chưa có đơn hàng.</p>}
          <ul className="mt-1 divide-y divide-stone-100">
            {(customer.recentOrders ?? []).map((o) => (
              <li key={o.id} className="min-w-0 py-2 last:pb-0">
                <p title={o.orderCode} className="truncate font-mono text-[11px] font-semibold text-[#0f1f3d]">{o.orderCode}</p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                  <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-stone-700">
                    {ADMIN_ORDER_STATUS[o.status as OrderStatus]?.label ?? o.status}
                  </span>
                  {o.totalAmount != null && <span className="font-medium tabular-nums text-stone-700">{currency.format(o.totalAmount)}</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="min-w-0 rounded-xl border border-stone-200/80 bg-white p-3">
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c] hover:underline"
          aria-expanded={showHistory}
        >
          Lịch sử xử lý {showHistory ? '▲' : '▼'}
        </button>
        {showHistory && (
          <ol className="mt-2 space-y-1.5 border-l border-stone-200 pl-3">
            {historyQuery.isLoading && <li className="text-stone-400">Đang tải…</li>}
            {(historyQuery.data ?? []).map((entry) => (
              <li key={entry.id} className="text-[11px] text-stone-700">
                <span className="font-medium">{describe(entry)}</span>
                {entry.actor?.displayName && <span className="text-stone-500"> · {entry.actor.displayName}</span>}
                {entry.reason && <span className="block text-stone-500">Lý do: {entry.reason}</span>}
                <span className="block text-[10px] text-stone-400">{formatRelative(entry.at)}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </aside>
  );
}
