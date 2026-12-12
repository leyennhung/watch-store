'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown, ClipboardList, History, ReceiptText, UserRound, type LucideIcon } from 'lucide-react';

import { useConversationHistory, useCustomerContext } from '@/features/chat/hooks/useSupportConversation';
import { formatRelative, STATUS_LABEL, TOPIC_LABEL } from '@/features/chat/utils/chat-format';
import type { ChatHistoryEntry, Conversation } from '@/features/chat/types/chat.type';
import { ADMIN_ORDER_STATUS } from '@/features/orders/utils/admin-order-status';
import type { OrderStatus } from '@/features/orders/types/order.type';
import ChatAvatar from '../shared/ChatAvatar';

const ACTION_LABEL: Record<string, string> = {
  CLAIM: 'Tiếp nhận',
  ASSIGN: 'Phân công',
  TRANSFER: 'Chuyển giao',
  RELEASE: 'Trả về hàng chờ',
  AUTO_RETURN: 'Tự động trả về hàng chờ',
};

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const card = 'min-w-0 rounded-xl border border-stone-200 bg-white p-3 shadow-sm';

function ContextHeading({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[#0f1f3d]">
      <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[#f3ebdb] text-[#785721]">
        <Icon size={13} aria-hidden="true" />
      </span>
      {children}
    </span>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-1.5 first:pt-0 last:pb-0">
      <dt className="text-[10px] text-stone-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-stone-800">{children}</dd>
    </div>
  );
}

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
    <aside className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain bg-[#f7f3eb] p-2.5 text-xs leading-snug [overflow-wrap:anywhere]" aria-label="Thông tin khách hàng">
      <section className={card}>
        <h3><ContextHeading icon={UserRound}>Khách hàng</ContextHeading></h3>
        {contextQuery.isLoading && <div className="mt-2 h-16 animate-pulse rounded bg-stone-100" />}
        {contextQuery.isError && <p className="mt-2 text-red-600">Không tải được thông tin khách hàng.</p>}
        {customer && (
          <>
            <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-[#faf8f3] p-2">
              <ChatAvatar name={customer.fullName ?? undefined} avatarUrl={conversation.customer?.avatarUrl} />
              <p className="min-w-0 text-sm font-semibold text-[#0f1f3d]">{customer.fullName || '—'}</p>
            </div>
            <dl className="mt-2.5 divide-y divide-stone-100">
              <DetailRow label="Email">{customer.email || '—'}</DetailRow>
              <DetailRow label="Điện thoại">{customer.phone || '—'}</DetailRow>
              {customer.memberSince && (
                <DetailRow label="Thành viên từ">{new Date(customer.memberSince).toLocaleDateString('vi-VN')}</DetailRow>
              )}
            </dl>
          </>
        )}
      </section>

      <section className={card}>
        <h3><ContextHeading icon={ClipboardList}>Ngữ cảnh</ContextHeading></h3>
        <dl className="mt-2.5 divide-y divide-stone-100">
          {conversation.topic && <DetailRow label="Chủ đề">{TOPIC_LABEL[conversation.topic]}</DetailRow>}
          {conversation.relatedOrder && <DetailRow label="Đơn hàng">{conversation.relatedOrder.orderCode}</DetailRow>}
          {conversation.relatedProduct && <DetailRow label="Sản phẩm">{conversation.relatedProduct.name}</DetailRow>}
          <DetailRow label="Phụ trách">{conversation.assignee?.displayName ?? 'Chưa có'}</DetailRow>
        </dl>
      </section>

      {customer?.ordersVisible && (
        <section className={card}>
          <h3 className="flex items-center justify-between gap-1">
            <ContextHeading icon={ReceiptText}>Đơn hàng gần đây</ContextHeading>
            {customer.orderCount !== undefined && <span className="rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-stone-700">{customer.orderCount}</span>}
          </h3>
          {(customer.recentOrders ?? []).length === 0 && <p className="mt-2 text-stone-500">Chưa có đơn hàng.</p>}
          <ul className="mt-2 space-y-1.5">
            {(customer.recentOrders ?? []).map((o) => {
              const status = ADMIN_ORDER_STATUS[o.status as OrderStatus];
              return (
              <li key={o.id} className="min-w-0 rounded-lg border border-stone-100 bg-[#faf8f3] p-2">
                <p title={o.orderCode} className="truncate font-mono text-[11px] font-semibold text-[#0f1f3d]">{o.orderCode}</p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                  <span className={`rounded-md border px-1.5 py-0.5 text-[10px] ${status?.className ?? 'border-stone-200 bg-stone-100 text-stone-700'}`}>
                    {status?.label ?? o.status}
                  </span>
                  {o.totalAmount != null && <span className="font-medium tabular-nums text-stone-700">{currency.format(o.totalAmount)}</span>}
                </div>
              </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className={card}>
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left hover:text-[#785721]"
          aria-expanded={showHistory}
        >
          <ContextHeading icon={History}>Lịch sử xử lý</ContextHeading>
          <ChevronDown size={14} aria-hidden="true" className={`shrink-0 text-stone-600 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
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
