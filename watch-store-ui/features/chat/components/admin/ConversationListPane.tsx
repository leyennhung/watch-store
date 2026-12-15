'use client';

import { useState } from 'react';
import { Inbox, LoaderCircle, Search } from 'lucide-react';

import ConversationStatusBadge from '../shared/ConversationStatusBadge';
import ChatAvatar from '../shared/ChatAvatar';
import { formatRelative, TOPIC_LABEL } from '@/features/chat/utils/chat-format';
import type { ChatStats, Conversation, SupportListFilters } from '@/features/chat/types/chat.type';

export interface InboxTab {
  key: string;
  label: string;
  filters: SupportListFilters;
  count?: (stats: ChatStats) => number;
  supervisorOnly?: boolean;
}

export const INBOX_TABS: InboxTab[] = [
  { key: 'waiting', label: 'Chờ tiếp nhận', filters: { status: 'WAITING' }, count: (s) => s.waiting },
  { key: 'mine', label: 'Của tôi', filters: { status: 'IN_PROGRESS', assignee: 'me' }, count: (s) => s.mineInProgress },
  { key: 'in-progress', label: 'Đang xử lý', filters: { status: 'IN_PROGRESS' }, count: (s) => s.inProgress, supervisorOnly: true },
  { key: 'resolved', label: 'Đã giải quyết', filters: { status: 'RESOLVED' } },
  { key: 'closed', label: 'Đã đóng', filters: { status: 'CLOSED' }, supervisorOnly: true },
  { key: 'all', label: 'Tất cả', filters: {} },
];

interface Props {
  tabs: InboxTab[];
  activeTab: string;
  onTabChange: (key: string) => void;
  unreadOnly: boolean;
  onUnreadOnlyChange: (value: boolean) => void;
  onSearch: (q: string) => void;
  stats?: ChatStats;
  conversations: Conversation[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}

/** Cột danh sách hội thoại: tab trạng thái, tìm kiếm, lọc chưa đọc, phân trang cursor. */
export default function ConversationListPane(props: Props) {
  const {
    tabs, activeTab, onTabChange, unreadOnly, onUnreadOnlyChange, onSearch, stats, conversations,
    selectedId, onSelect, isLoading, isError, onRetry, hasMore, isLoadingMore, onLoadMore,
  } = props;
  const [query, setQuery] = useState('');

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-white" aria-label="Danh sách hội thoại">
      <div className="shrink-0 space-y-2 border-b border-stone-200 p-3">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSearch(query);
          }}
          className="flex h-9 items-center gap-2 rounded-lg border border-stone-200 bg-[#faf8f3] px-2.5 focus-within:border-[#9a7b3c]"
        >
          <Search size={14} className="shrink-0 text-stone-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onBlur={() => onSearch(query)}
            placeholder="Tên, email khách hoặc mã đơn…"
            aria-label="Tìm hội thoại"
            className="w-full min-w-0 bg-transparent text-[12px] outline-none"
          />
        </form>
        <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Lọc hội thoại">
          {tabs.map((tab) => {
            const count = stats && tab.count ? tab.count(stats) : undefined;
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.key)}
                className={`flex min-h-8 min-w-0 items-center justify-between gap-1 rounded-lg border px-2 py-1 text-left text-[11px] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#9a7b3c] ${active
                  ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white'
                  : 'border-stone-200 bg-[#faf8f3] text-stone-700 hover:border-[#d9c7a2] hover:bg-[#f6f2e9]'}`}
              >
                <span className="min-w-0">{tab.label}</span>
                {count !== undefined && count > 0 && (
                  <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${active ? 'bg-white/15 text-[#f1dba6]' : 'bg-[#eee5d3] text-[#6d531e]'}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-100 px-2 py-1.5 text-[11px] text-stone-600 hover:bg-stone-50">
          <input type="checkbox" className="size-3.5 accent-[#0f1f3d]" checked={unreadOnly} onChange={(event) => onUnreadOnlyChange(event.target.checked)} />
          Chỉ hội thoại có tin chưa đọc
          {stats && stats.supportUnread > 0 && (
            <span className="ml-auto rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{stats.supportUnread}</span>
          )}
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading && (
          <div className="space-y-2 p-3">
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-stone-100" />)}
          </div>
        )}
        {isError && !isLoading && (
          <div className="m-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            Không tải được danh sách.{' '}
            <button type="button" className="font-semibold underline" onClick={onRetry}>Thử lại</button>
          </div>
        )}
        {!isLoading && !isError && conversations.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center text-xs text-stone-500">
            <Inbox size={28} className="text-stone-300" />
            Không có cuộc hội thoại nào.
          </div>
        )}
        <ul className="space-y-1.5 bg-[#fdfbf7] p-2">
          {conversations.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                aria-current={c.id === selectedId}
                className={`flex w-full gap-2.5 rounded-xl border px-2.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#9a7b3c] ${c.id === selectedId
                  ? 'border-[#cdb589] bg-[#f1e7d4]'
                  : 'border-stone-100 bg-white hover:border-stone-300'}`}
              >
                <ChatAvatar name={c.customer?.displayName} avatarUrl={c.customer?.avatarUrl} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={`truncate text-[12px] ${c.unreadCount > 0 ? 'font-bold text-stone-900' : 'font-semibold text-stone-800'}`}>
                      {c.customer?.displayName ?? `Hội thoại #${c.id}`}
                    </span>
                    <span className="ml-auto shrink-0 text-[10px] text-stone-400">{formatRelative(c.lastMessageAt)}</span>
                  </span>
                  <span className={`mt-0.5 block truncate text-[11px] ${c.unreadCount > 0 ? 'text-stone-800' : 'text-stone-500'}`}>
                    {c.lastMessagePreview || '—'}
                  </span>
                  <span className="mt-1 flex items-center gap-1.5">
                    <ConversationStatusBadge status={c.status} />
                    {c.topic && <span className="text-[10px] text-stone-400">{TOPIC_LABEL[c.topic]}</span>}
                    {c.assignee && <span className="truncate text-[10px] text-stone-400">· {c.assignee.displayName}</span>}
                    {c.unreadCount > 0 && (
                      <span className="ml-auto rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{c.unreadCount}</span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {hasMore && (
          <div className="p-3 text-center">
            <button
              type="button"
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9a7b3c] hover:underline disabled:opacity-50"
            >
              {isLoadingMore && <LoaderCircle size={12} className="animate-spin" />} Tải thêm
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
