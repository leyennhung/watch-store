'use client';

import { Fragment, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type UIEvent } from 'react';
import { ChevronDown, LoaderCircle } from 'lucide-react';

import { LocalMessageBubble, ServerMessageBubble, type BubbleSide } from './MessageBubble';
import { dayKey, formatDayLabel } from '@/features/chat/utils/chat-format';
import type { ChatContext, ChatMessage, LocalMessage } from '@/features/chat/types/chat.type';

const NEAR_BOTTOM_PX = 80;
const NEAR_TOP_PX = 60;

interface Props {
  context: ChatContext;
  messages: ChatMessage[];
  pending: LocalMessage[];
  otherSideLastReadMessageId?: number;
  isLoading: boolean;
  isError: boolean;
  onReload: () => void;
  hasOlder: boolean;
  isLoadingOlder: boolean;
  onLoadOlder: () => void;
  onRetry: (clientMessageId: string) => void;
  onDiscard: (clientMessageId: string) => void;
  onAtBottomChange?: (atBottom: boolean) => void;
  emptyState: ReactNode;
  renderAttachments?: (message: ChatMessage) => ReactNode;
  renderLocalAttachments?: (message: LocalMessage) => ReactNode;
}

function scrollElementToBottom(el: HTMLDivElement | null, behavior: ScrollBehavior = 'auto'): void {
  if (el) el.scrollTo({ top: el.scrollHeight, behavior });
}

function sideOf(context: ChatContext, message: ChatMessage): BubbleSide {
  const fromCustomer = message.senderType === 'CUSTOMER';
  return context === 'customer' ? (fromCustomer ? 'right' : 'left') : (fromCustomer ? 'left' : 'right');
}

/**
 * Danh sách tin nhắn có phân trang ngược và quản lý vị trí cuộn:
 * - Đang ở cuối danh sách: tự cuộn xuống khi có tin mới.
 * - Đang đọc tin cũ: KHÔNG tự cuộn; hiện nút "tin nhắn mới".
 * - Tải thêm tin cũ (cuộn lên đầu): giữ nguyên vị trí đang đọc.
 * Component nên được render với key = id hội thoại để đặt lại trạng thái khi đổi hội thoại.
 */
export default function MessageList(props: Props) {
  const {
    context, messages, pending, otherSideLastReadMessageId, isLoading, isError, onReload,
    hasOlder, isLoadingOlder, onLoadOlder, onRetry, onDiscard, onAtBottomChange, emptyState,
    renderAttachments, renderLocalAttachments,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const atBottomRef = useRef(true);
  const restoreRef = useRef<{ height: number; top: number } | null>(null);
  const initialScrollDoneRef = useRef(false);

  const latestId = messages.length > 0 ? messages[messages.length - 1].id : 0;
  const firstId = messages.length > 0 ? messages[0].id : 0;

  const [atBottom, setAtBottom] = useState(true);
  const [lastSeenId, setLastSeenId] = useState(latestId);

  // Tin nhắn mới của phía bên kia đến khi người dùng đang đọc tin cũ.
  const unseenCount = useMemo(() => (atBottom ? 0 : messages.filter(
    (m) => m.id > lastSeenId && m.senderType !== 'SYSTEM' && sideOf(context, m) === 'left',
  ).length), [atBottom, messages, lastSeenId, context]);

  // Tin cuối cùng của phía mình mà phía bên kia đã đọc.
  const seenMessageId = useMemo(() => {
    if (!otherSideLastReadMessageId) return undefined;
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const m = messages[i];
      if (m.id <= otherSideLastReadMessageId && m.senderType !== 'SYSTEM' && sideOf(context, m) === 'right') return m.id;
    }
    return undefined;
  }, [messages, otherSideLastReadMessageId, context]);

  // Lần đầu có dữ liệu: cuộn xuống cuối.
  useLayoutEffect(() => {
    if (isLoading || initialScrollDoneRef.current) return;
    initialScrollDoneRef.current = true;
    scrollElementToBottom(containerRef.current);
  }, [isLoading]);

  // Sau khi tải tin cũ: bù phần chiều cao mới thêm để giữ nguyên vị trí đang đọc.
  useLayoutEffect(() => {
    const el = containerRef.current;
    const restore = restoreRef.current;
    if (!el || !restore) return;
    el.scrollTop = el.scrollHeight - restore.height + restore.top;
    restoreRef.current = null;
  }, [firstId]);

  // Tin mới (hoặc tin optimistic của chính mình): chỉ tự cuộn khi người dùng đang ở cuối danh sách.
  useLayoutEffect(() => {
    if (atBottomRef.current) scrollElementToBottom(containerRef.current);
  }, [latestId, pending.length]);

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX;
    atBottomRef.current = nearBottom;
    if (nearBottom !== atBottom) {
      setAtBottom(nearBottom);
      onAtBottomChange?.(nearBottom);
    }
    if (nearBottom && latestId !== lastSeenId) setLastSeenId(latestId);
    if (el.scrollTop < NEAR_TOP_PX && hasOlder && !isLoadingOlder && restoreRef.current === null) {
      restoreRef.current = { height: el.scrollHeight, top: el.scrollTop };
      onLoadOlder();
    }
  };

  return (
    // Khung ngoài chiếm phần còn lại của cột (flex-1 + min-h-0); vùng cuộn duy nhất được đặt absolute
    // để có chiều cao xác định, không phụ thuộc cách trình duyệt tính phần trăm chiều cao của flex item.
    <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="absolute inset-0 space-y-3 overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-3"
      >
        {isLoading && (
          <div className="space-y-3" aria-label="Đang tải tin nhắn">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`flex ${i % 2 ? 'justify-end' : ''}`}>
                <div className="h-9 w-2/3 animate-pulse rounded-2xl bg-stone-100" />
              </div>
            ))}
          </div>
        )}

        {isError && !isLoading && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-center text-xs text-red-700">
            Không tải được tin nhắn.{' '}
            <button type="button" onClick={onReload} className="font-semibold underline">Thử lại</button>
          </div>
        )}

        {!isLoading && !isError && hasOlder && (
          <div className="flex justify-center py-1 text-[11px] text-stone-400">
            {isLoadingOlder
              ? <span className="inline-flex items-center gap-1"><LoaderCircle size={12} className="animate-spin" /> Đang tải tin cũ…</span>
              : <button type="button" onClick={onLoadOlder} className="hover:underline">Tải tin nhắn cũ hơn</button>}
          </div>
        )}

        {!isLoading && !isError && messages.length === 0 && pending.length === 0 && emptyState}

        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const newDay = !previous || dayKey(previous.createdAt) !== dayKey(message.createdAt);
          const side = sideOf(context, message);
          const showSender = message.senderType !== 'SYSTEM' && (side === 'left' || (context === 'support' && !message.mine))
            && (!previous || previous.senderType !== message.senderType || previous.sender?.displayName !== message.sender?.displayName || newDay);
          return (
            <Fragment key={message.id}>
              {newDay && (
                <div className="flex items-center gap-2 py-1 text-[10px] uppercase tracking-wider text-stone-400">
                  <span className="h-px flex-1 bg-stone-200" />
                  {formatDayLabel(message.createdAt)}
                  <span className="h-px flex-1 bg-stone-200" />
                </div>
              )}
              <ServerMessageBubble
                message={message}
                side={side}
                showSender={showSender}
                seen={message.id === seenMessageId}
                attachments={renderAttachments?.(message)}
              />
            </Fragment>
          );
        })}

        {pending.map((message) => (
          <LocalMessageBubble
            key={message.clientMessageId}
            message={message}
            attachments={renderLocalAttachments?.(message)}
            onRetry={onRetry}
            onDiscard={onDiscard}
          />
        ))}
      </div>

      {!atBottom && (
        <button
          type="button"
          onClick={() => scrollElementToBottom(containerRef.current, 'smooth')}
          className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#0f1f3d] px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg hover:bg-[#1b3052]"
        >
          <ChevronDown size={13} />
          {unseenCount > 0 ? `${unseenCount} tin nhắn mới` : 'Xuống cuối'}
        </button>
      )}
    </div>
  );
}
