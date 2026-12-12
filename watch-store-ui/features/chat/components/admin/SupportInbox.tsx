'use client';

import { useMemo, useState } from 'react';
import { MessageSquareText } from 'lucide-react';

import ConnectionBanner from '../shared/ConnectionBanner';
import ConversationListPane, { INBOX_TABS } from './ConversationListPane';
import ConversationThreadPane from './ConversationThreadPane';
import CustomerContextPane from './CustomerContextPane';
import { useChatRealtime } from '@/features/chat/realtime/ChatRealtimeProvider';
import { useSupportInbox } from '@/features/chat/hooks/useSupportInbox';
import type { SupportListFilters } from '@/features/chat/types/chat.type';

/**
 * Trang quản lý chat dùng chung cho STAFF và ADMIN.
 * Khác biệt giữa vai trò chỉ nằm ở dữ liệu backend trả về (phạm vi hội thoại, allowedActions)
 * và các tab dành riêng cho supervisor.
 */
export default function SupportInbox({ userId }: { userId: string }) {
  const { isSupervisor, status, retry } = useChatRealtime();
  const tabs = useMemo(() => INBOX_TABS.filter((t) => !t.supervisorOnly || isSupervisor), [isSupervisor]);
  const [tabKey, setTabKey] = useState('waiting');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [contextOpen, setContextOpen] = useState(true);

  const filters = useMemo<SupportListFilters>(() => {
    const tab = tabs.find((t) => t.key === tabKey) ?? tabs[0];
    return { ...tab.filters, unreadOnly: unreadOnly || undefined, q: q.trim() || undefined };
  }, [tabs, tabKey, unreadOnly, q]);

  const inbox = useSupportInbox(userId, filters);

  return (
    <div className="mx-auto flex h-[calc(100dvh-9rem-var(--admin-toolbar-height,0px))] min-h-0 w-full max-w-[1600px] flex-col gap-2 text-[#0f1f3d]">
      <div className="flex shrink-0 items-center justify-between gap-3 px-1 py-1.5 sm:px-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#ece2cf] text-[#785721]">
            <MessageSquareText size={17} aria-hidden="true" />
          </span>
          <h1 className="font-display text-lg leading-tight sm:text-xl">Trò chuyện &amp; Khách hàng</h1>
        </div>
        {inbox.stats && (
          <dl className="hidden flex-wrap justify-end gap-1.5 text-[11px] sm:flex">
            <div className="flex gap-1.5 rounded-full border border-[#e4d7bd] bg-[#f6efdf] px-2.5 py-1"><dt>Chờ tiếp nhận</dt><dd className="font-semibold text-[#785721]">{inbox.stats.waiting}</dd></div>
            <div className="flex gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1"><dt>Của tôi</dt><dd className="font-semibold">{inbox.stats.mineInProgress}</dd></div>
            {inbox.stats.supportUnread > 0 && (
              <div className="flex gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-800"><dt>Chưa đọc</dt><dd className="font-semibold">{inbox.stats.supportUnread}</dd></div>
            )}
          </dl>
        )}
      </div>
      <ConnectionBanner status={status} onRetry={retry} />

      {/*
        Dùng flex thay cho grid: hàng grid mặc định co giãn theo nội dung (auto) nên cột cao vượt khung,
        nội dung bị cắt và vùng cuộn bên trong không hoạt động. Mỗi cột: min-h-0 + một vùng cuộn riêng.
      */}
      <div className="flex min-h-0 flex-1 gap-3">
        <div className={`${selectedId ? 'hidden lg:flex' : 'flex'} min-h-0 w-full shrink-0 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm lg:w-[275px] xl:w-[300px]`}>
          <ConversationListPane
            tabs={tabs}
            activeTab={tabKey}
            onTabChange={setTabKey}
            unreadOnly={unreadOnly}
            onUnreadOnlyChange={setUnreadOnly}
            onSearch={setQ}
            stats={inbox.stats}
            conversations={inbox.conversations}
            selectedId={selectedId}
            onSelect={setSelectedId}
            isLoading={inbox.isLoading}
            isError={inbox.isError}
            onRetry={() => void inbox.refetch()}
            hasMore={!!inbox.hasMore}
            isLoadingMore={inbox.isLoadingMore}
            onLoadMore={() => void inbox.loadMore()}
          />
        </div>

        <div className={`${selectedId ? 'flex' : 'hidden lg:flex'} min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm`}>
          {selectedId ? (
            <ConversationThreadPane
              key={selectedId}
              userId={userId}
              conversationId={selectedId}
              onBack={() => setSelectedId(null)}
              contextOpen={contextOpen}
              onToggleContext={() => setContextOpen((v) => !v)}
              renderContext={(conversation) => <CustomerContextPane userId={userId} conversation={conversation} />}
            />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_at_center,#fff_0%,#f5f1e8_100%)] px-6 text-center">
              <span className="mb-2 grid size-14 place-items-center rounded-2xl border border-[#e5c98e]/50 bg-white text-[#8a6a2d] shadow-sm">
                <MessageSquareText size={25} aria-hidden="true" />
              </span>
              <p className="font-display text-xl text-[#0f1f3d]">Chọn một cuộc hội thoại</p>
              <p className="text-xs text-stone-600">Chọn từ danh sách để xem tin nhắn và trả lời khách hàng.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
