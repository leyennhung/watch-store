'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle, Minus, X } from 'lucide-react';

import ConnectionBanner from './shared/ConnectionBanner';
import AssistantPanel from './AssistantPanel';
import AttachmentComposer from './shared/AttachmentComposer';
import MessageAttachments, { LocalAttachmentSummary } from './shared/MessageAttachments';
import MessageList from './shared/MessageList';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { CHAT_FEATURE_ENABLED, useChatRealtime } from '@/features/chat/realtime/ChatRealtimeProvider';
import { useCustomerChat } from '@/features/chat/hooks/useCustomerChat';
import { useConversationMessages } from '@/features/chat/hooks/useConversationMessages';
import { useMarkConversationRead } from '@/features/chat/hooks/useMarkConversationRead';
import { TOPIC_LABEL } from '@/features/chat/utils/chat-format';
import type { Conversation, ConversationTopic } from '@/features/chat/types/chat.type';

const HIDDEN_PREFIXES = ['/admin', '/login', '/register', '/forgot-password', '/session'];
const TOPICS: ConversationTopic[] = ['PRODUCT', 'ORDER', 'WARRANTY', 'OTHER'];

/**
 * Nút chat nổi ở góc dưới bên phải và cửa sổ chat của khách hàng.
 * Ẩn ở trang quản trị/trang xác thực và với tài khoản không phải khách hàng.
 */
export default function CustomerChatWidget() {
  const pathname = usePathname();
  const { userId, isCustomer, isLoading } = useAuthUser();
  const [open, setOpen] = useState(false);
  const [assistant, setAssistant] = useState(true);

  const hidden = !CHAT_FEATURE_ENABLED || HIDDEN_PREFIXES.some((prefix) => pathname?.startsWith(prefix));
  if (hidden || isLoading || (userId && !isCustomer)) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      <div hidden={!open}>
        <div
          role="dialog"
          aria-label="Chăm sóc khách hàng"
          className="fixed inset-0 flex min-h-0 flex-col overflow-hidden bg-[#fbf8f2] shadow-2xl sm:static sm:h-[600px] sm:max-h-[calc(100dvh-3rem)] sm:w-[380px] sm:rounded-2xl sm:border sm:border-stone-200"
        >
          <div className="flex shrink-0 bg-[#0f1f3d] px-3 pt-3 text-xs font-semibold">
            {['Trợ lý AI', 'Nhắn nhân viên'].map((label, index) => (
              <button key={label} type="button" aria-pressed={assistant === (index === 0)}
                onClick={() => setAssistant(index === 0)}
                className="flex-1 rounded-lg py-2 text-white hover:bg-white/10 aria-pressed:bg-[#e9d9b2] aria-pressed:text-[#0f1f3d]">
                {label}
              </button>
            ))}
          </div>
          {assistant && <PanelHeader subtitle="Tư vấn đồng hồ · Giá và tồn kho từ cửa hàng" onMinimize={() => setOpen(false)} />}
          <AssistantPanel key={userId ?? 'guest'} active={open && assistant} />
          {open && !assistant && (userId
            ? <CustomerChatPanel userId={userId} onMinimize={() => setOpen(false)} />
            : <GuestPanel onClose={() => setOpen(false)} />)}
        </div>
      </div>
      {!open && (
        <LauncherButton userId={userId} onOpen={() => setOpen(true)} />
      )}
    </div>
  );
}

function LauncherButton({ userId, onOpen }: { userId: string | null; onOpen: () => void }) {
  return userId ? <CustomerLauncher userId={userId} onOpen={onOpen} /> : <LauncherShell unread={0} onOpen={onOpen} />;
}

function CustomerLauncher({ userId, onOpen }: { userId: string; onOpen: () => void }) {
  const { unreadCount } = useCustomerChat(userId, true);
  return <LauncherShell unread={unreadCount} onOpen={onOpen} />;
}

function LauncherShell({ unread, onOpen }: { unread: number; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={unread > 0 ? `Mở chat, ${unread} tin nhắn chưa đọc` : 'Mở chat với bộ phận chăm sóc khách hàng'}
      className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#0f1f3d] text-[#e9d9b2] shadow-xl transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9a7b3c] focus-visible:ring-offset-2"
    >
      <MessageCircle size={24} />
      {unread > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </button>
  );
}

function PanelHeader({ subtitle, onMinimize, onClose }: { subtitle?: string; onMinimize?: () => void; onClose?: () => void }) {
  return (
    <div className="flex shrink-0 items-center gap-3 bg-[#0f1f3d] px-4 py-3 text-white">
      <div className="min-w-0 flex-1">
        <p className="font-display text-base leading-tight">WINNIEE · Chăm sóc khách hàng</p>
        {subtitle && <p className="truncate text-[11px] text-[#e9d9b2]">{subtitle}</p>}
      </div>
      {onMinimize && (
        <button type="button" onClick={onMinimize} aria-label="Thu nhỏ cửa sổ chat" className="rounded p-1 hover:bg-white/10">
          <Minus size={16} />
        </button>
      )}
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Đóng cửa sổ chat" className="rounded p-1 hover:bg-white/10">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

function GuestPanel({ onClose }: { onClose: () => void }) {
  return (
    <>
      <PanelHeader subtitle="Chúng tôi luôn sẵn sàng hỗ trợ bạn" onClose={onClose} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <MessageCircle size={36} className="text-[#9a7b3c]" />
        <p className="text-sm text-stone-700">Vui lòng đăng nhập để trò chuyện với nhân viên hỗ trợ và xem lại lịch sử tin nhắn.</p>
        <Link href="/login" className="rounded-md bg-[#0f1f3d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1b3052]">
          Đăng nhập
        </Link>
      </div>
    </>
  );
}

function statusSubtitle(conversation: Conversation | null): string {
  if (!conversation) return 'Chúng tôi luôn sẵn sàng hỗ trợ bạn';
  switch (conversation.status) {
    case 'WAITING': return 'Đang chờ nhân viên tiếp nhận…';
    case 'IN_PROGRESS': return `Đang hỗ trợ · ${conversation.assignee?.displayName ?? 'Nhân viên hỗ trợ'}`;
    case 'RESOLVED': return 'Đã giải quyết · Bạn có thể nhắn tiếp nếu cần';
    case 'CLOSED': return 'Cuộc hội thoại đã kết thúc';
  }
}

function CustomerChatPanel({ userId, onMinimize }: { userId: string; onMinimize: () => void }) {
  const { status: connection, retry } = useChatRealtime();
  const { conversation, isLoading, isError, refetch, setConversation, createEnsureConversation } = useCustomerChat(userId, true);
  const [topic, setTopic] = useState<ConversationTopic>('OTHER');

  // Hội thoại đã đóng vẫn hiển thị lịch sử cho tới khi khách chọn bắt đầu hội thoại mới.
  const activeConversation = conversation;
  const conversationId = activeConversation?.id ?? null;
  const ensureConversation = useMemo(() => createEnsureConversation(topic), [createEnsureConversation, topic]);

  const thread = useConversationMessages({ userId, context: 'customer', conversationId, ensureConversation });
  const [atBottom, setAtBottom] = useState(true);

  const onReadUpdated = useCallback((updated: Conversation) => setConversation(updated), [setConversation]);
  useMarkConversationRead({
    context: 'customer',
    conversation: activeConversation,
    messages: thread.messages,
    active: true,
    atBottom,
    onUpdated: onReadUpdated,
  });

  const closed = activeConversation?.status === 'CLOSED';
  const needsTopic = !activeConversation && thread.pending.length === 0;

  return (
    <>
      <PanelHeader subtitle={statusSubtitle(activeConversation)} onMinimize={onMinimize} />
      <ConnectionBanner status={connection} onRetry={retry} />

      {isError && (
        <div className="m-3 shrink-0 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          Không tải được cuộc hội thoại.{' '}
          <button type="button" className="font-semibold underline" onClick={() => void refetch()}>Thử lại</button>
        </div>
      )}

      {/*
        Key phải khác nhau giữa các phần tử anh em: trước đây danh sách và ô soạn cùng dùng key
        `conversationId ?? 'new'`, React không gỡ được instance cũ khi key đổi (new → id) nên danh sách
        tin nhắn, lời chào và tin "Đang gửi…" bị nhân bản.
      */}
      <MessageList
        key={`messages-${conversationId ?? 'new'}`}
        context="customer"
        messages={thread.messages}
        pending={thread.pending}
        otherSideLastReadMessageId={activeConversation?.otherSideLastReadMessageId}
        isLoading={isLoading || (conversationId !== null && thread.isLoading)}
        isError={thread.isError}
        onReload={() => void thread.refetch()}
        hasOlder={!!thread.hasOlder}
        isLoadingOlder={thread.isLoadingOlder}
        onLoadOlder={() => void thread.loadOlder()}
        onRetry={thread.retry}
        onDiscard={thread.discard}
        onAtBottomChange={setAtBottom}
        renderAttachments={(message) => (message.attachments && message.attachments.length > 0
          ? <MessageAttachments userId={userId} context="customer" conversationId={message.conversationId} attachments={message.attachments} />
          : null)}
        renderLocalAttachments={(message) => <LocalAttachmentSummary attachments={message.attachments} />}
        emptyState={needsTopic ? (
          <div className="space-y-3 px-2 py-4 text-center">
            <p className="text-sm text-stone-700">Xin chào! Bạn cần hỗ trợ về vấn đề gì?</p>
            <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Chủ đề hỗ trợ">
              {TOPICS.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={topic === value}
                  onClick={() => setTopic(value)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${topic === value
                    ? 'border-[#9a7b3c] bg-[#f6f2e9] text-[#7a5f28]'
                    : 'border-stone-300 bg-white text-stone-600 hover:border-[#9a7b3c]'}`}
                >
                  {TOPIC_LABEL[value]}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-stone-500">Nhập câu hỏi bên dưới, nhân viên sẽ phản hồi sớm nhất.</p>
          </div>
        ) : null}
      />

      {closed ? (
        <div className="shrink-0 border-t border-stone-200 bg-white px-3 py-3 text-center">
          <p className="mb-2 text-[11px] text-stone-500">Cuộc hội thoại đã kết thúc.</p>
          <button
            type="button"
            onClick={() => setConversation(null)}
            className="rounded-md bg-[#0f1f3d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1b3052]"
          >
            Bắt đầu cuộc trò chuyện mới
          </button>
        </div>
      ) : (
        <AttachmentComposer
          key={`composer-${conversationId ?? 'new'}`}
          context="customer"
          conversationId={conversationId}
          onSend={thread.send}
          placeholder={activeConversation ? 'Nhập tin nhắn…' : `Hỏi về ${TOPIC_LABEL[topic].toLowerCase()}…`}
        />
      )}
    </>
  );
}
