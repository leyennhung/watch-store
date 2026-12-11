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
    <div className="mx-auto flex h-[calc(100dvh-9rem)] min-h-0 w-full max-w-[1600px] flex-col overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-200 px-4 py-2.5">
        <div>
          <h1 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">Trò chuyện &amp; Khách hàng</h1>
        </div>
        {inbox.stats && (
          <p className="hidden text-right text-[11px] text-stone-500 sm:block">
            Chờ tiếp nhận: <b className="text-amber-700">{inbox.stats.waiting}</b> · Của tôi: <b>{inbox.stats.mineInProgress}</b>
            {inbox.stats.supportUnread > 0 && <> · Chưa đọc: <b className="text-red-600">{inbox.stats.supportUnread}</b></>}
          </p>
        )}
      </div>
      <ConnectionBanner status={status} onRetry={retry} />

      {/*
        Dùng flex thay cho grid: hàng grid mặc định co giãn theo nội dung (auto) nên cột cao vượt khung,
        nội dung bị cắt và vùng cuộn bên trong không hoạt động. Mỗi cột: min-h-0 + một vùng cuộn riêng.
      */}
      <div className="flex min-h-0 flex-1">
        <div className={`${selectedId ? 'hidden lg:flex' : 'flex'} min-h-0 w-full shrink-0 flex-col lg:w-[300px] xl:w-[320px]`}>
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

        <div className={`${selectedId ? 'flex' : 'hidden lg:flex'} min-h-0 min-w-0 flex-1 flex-col`}>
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
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#fbf8f2] text-center text-sm text-stone-500">
              <MessageSquareText size={32} className="text-stone-300" />
              Chọn một cuộc hội thoại để xem và trả lời.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
