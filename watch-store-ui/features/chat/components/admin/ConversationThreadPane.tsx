'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRightLeft, CircleCheck, Lock, LockOpen, PanelRightOpen, Undo2, UserCheck } from 'lucide-react';

import ConversationStatusBadge from '../shared/ConversationStatusBadge';
import ChatAvatar from '../shared/ChatAvatar';
import AttachmentComposer from '../shared/AttachmentComposer';
import MessageAttachments, { LocalAttachmentSummary } from '../shared/MessageAttachments';
import MessageList from '../shared/MessageList';
import StaffPickerDialog from './StaffPickerDialog';
import CloseConversationDialog from './CloseConversationDialog';
import { useConversationMessages } from '@/features/chat/hooks/useConversationMessages';
import { useMarkConversationRead } from '@/features/chat/hooks/useMarkConversationRead';
import { useSupportConversation } from '@/features/chat/hooks/useSupportConversation';
import type { ChatAction, Conversation } from '@/features/chat/types/chat.type';

interface Props {
  userId: string;
  conversationId: number;
  onBack: () => void;
  onToggleContext: () => void;
  renderContext: (conversation: Conversation) => ReactNode;
  contextOpen: boolean;
}

type DialogState = null | 'transfer' | 'assign' | 'close';

/** Khung hội thoại phía nhân viên: thao tác quản lý (theo allowedActions), tin nhắn và ô trả lời. */
export default function ConversationThreadPane({ userId, conversationId, onBack, onToggleContext, renderContext, contextOpen }: Props) {
  const { conversation, isLoading, isError, notFound, refetch, perform, isPerforming, updateConversation } =
    useSupportConversation(userId, conversationId);
  const thread = useConversationMessages({ userId, context: 'support', conversationId });
  const [atBottom, setAtBottom] = useState(true);
  const [dialog, setDialog] = useState<DialogState>(null);
  // Màn hình < xl: thông tin khách hàng là ngăn trượt, mặc định đóng để không che tin nhắn.
  const [drawerOpen, setDrawerOpen] = useState(false);

  const onReadUpdated = useCallback((updated: Conversation) => updateConversation(updated), [updateConversation]);
  useMarkConversationRead({
    context: 'support',
    conversation,
    messages: thread.messages,
    active: !!conversation,
    atBottom,
    onUpdated: onReadUpdated,
  });

  if (notFound) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-stone-500">
        <Lock size={24} className="text-stone-300" />
        Cuộc hội thoại không tồn tại hoặc bạn không còn quyền truy cập (có thể đã được chuyển giao).
        <button type="button" onClick={onBack} className="mt-2 text-xs font-semibold text-[#9a7b3c] hover:underline lg:hidden">Quay lại danh sách</button>
      </div>
    );
  }

  const actions = new Set<ChatAction>(conversation?.allowedActions ?? []);
  const canReply = actions.has('REPLY');
  const replyBlockedReason = !conversation
    ? undefined
    : conversation.status === 'WAITING'
      ? 'Tiếp nhận cuộc hội thoại để trả lời khách hàng.'
      : conversation.status === 'RESOLVED'
        ? 'Hội thoại đã được giải quyết. Hội thoại sẽ mở lại khi khách nhắn tiếp.'
        : conversation.status === 'CLOSED'
          ? 'Hội thoại đã đóng.'
          : 'Chỉ nhân viên phụ trách mới trả lời được cuộc hội thoại này.';

  const button = (action: ChatAction, label: string, icon: ReactNode, onClick: () => void, danger = false) =>
    actions.has(action) && (
      <button
        key={action}
        type="button"
        disabled={isPerforming}
        onClick={onClick}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors disabled:opacity-50 ${danger
          ? 'border-red-200 text-red-700 hover:bg-red-50'
          : action === 'CLAIM'
            ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white hover:bg-[#1b3052]'
            : 'border-stone-200 bg-white text-stone-700 hover:border-[#9a7b3c] hover:bg-[#f6f2e9]'}`}
      >
        {icon}{label}
      </button>
    );

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#f9f8f4]" aria-label="Nội dung hội thoại">
        <header className="shrink-0 space-y-2 border-b border-stone-200 bg-white px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={onBack} aria-label="Quay lại danh sách" className="rounded p-1 hover:bg-stone-100 lg:hidden">
              <ArrowLeft size={16} />
            </button>
            {conversation && (
              <ChatAvatar name={conversation.customer?.displayName} avatarUrl={conversation.customer?.avatarUrl} />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#0f1f3d]">
                {isLoading ? 'Đang tải…' : conversation?.customer?.displayName ?? `Hội thoại #${conversationId}`}
              </p>
              {conversation && (
                <p className="flex items-center gap-1.5 text-[11px] text-stone-500">
                  <ConversationStatusBadge status={conversation.status} />
                  <span className="truncate">Phụ trách: {conversation.assignee?.displayName ?? 'chưa có'}</span>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label="Thông tin khách hàng"
              aria-pressed={drawerOpen}
              className="grid size-8 shrink-0 place-items-center rounded-lg border border-stone-200 text-[#0f1f3d] hover:bg-stone-100 xl:hidden"
            >
              <PanelRightOpen size={16} />
            </button>
            <button
              type="button"
              onClick={onToggleContext}
              aria-label={contextOpen ? 'Ẩn cột thông tin khách hàng' : 'Hiện cột thông tin khách hàng'}
              aria-pressed={contextOpen}
              className="hidden size-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-[#0f1f3d] hover:bg-stone-100 xl:inline-flex"
            >
              <PanelRightOpen size={16} />
            </button>
          </div>
          {conversation && actions.size > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {button('CLAIM', 'Tiếp nhận', <UserCheck size={13} />, () => perform({ type: 'claim' }))}
              {button('TRANSFER', 'Chuyển giao', <ArrowRightLeft size={13} />, () => setDialog('transfer'))}
              {button('ASSIGN', 'Phân công', <UserCheck size={13} />, () => setDialog('assign'))}
              {button('RELEASE', 'Trả về hàng chờ', <Undo2 size={13} />, () => perform({ type: 'release' }))}
              {button('RESOLVE', 'Đã giải quyết', <CircleCheck size={13} />, () => perform({ type: 'resolve' }))}
              {button('REOPEN', 'Mở lại', <LockOpen size={13} />, () => perform({ type: 'reopen' }))}
              {button('CLOSE', 'Đóng', <Lock size={13} />, () => setDialog('close'), true)}
            </div>
          )}
        </header>

        {isError && (
          <div className="m-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            Không tải được hội thoại. <button type="button" className="font-semibold underline" onClick={() => void refetch()}>Thử lại</button>
          </div>
        )}

        {/* Không đặt key cho danh sách và ô soạn: cả pane đã được remount theo hội thoại (key ở SupportInbox).
            Trước đây hai phần tử anh em này dùng chung một key (id hội thoại) gây cảnh báo key trùng
            và React giữ lại instance cũ, làm danh sách tin nhắn bị nhân bản. */}
        <MessageList
          context="support"
          messages={thread.messages}
          pending={thread.pending}
          otherSideLastReadMessageId={conversation?.otherSideLastReadMessageId}
          isLoading={thread.isLoading}
          isError={thread.isError}
          onReload={() => void thread.refetch()}
          hasOlder={!!thread.hasOlder}
          isLoadingOlder={thread.isLoadingOlder}
          onLoadOlder={() => void thread.loadOlder()}
          onRetry={thread.retry}
          onDiscard={thread.discard}
          onAtBottomChange={setAtBottom}
          renderAttachments={(message) => (message.attachments && message.attachments.length > 0
            ? <MessageAttachments userId={userId} context="support" conversationId={message.conversationId} attachments={message.attachments} />
            : null)}
          renderLocalAttachments={(message) => <LocalAttachmentSummary attachments={message.attachments} />}
          emptyState={<p className="mx-auto mt-7 w-fit rounded-full border border-stone-200 bg-white/80 px-4 py-2 text-xs text-stone-600">Chưa có tin nhắn.</p>}
        />

        <div className="shrink-0 border-t border-stone-200 bg-[#f9f8f4] px-2 pb-1 [&>div]:rounded-xl [&>div]:border-t-0 [&>div]:bg-transparent [&_textarea]:border-stone-200 [&_textarea]:bg-white [&_textarea:focus]:border-[#9a7b3c]">
          <AttachmentComposer
            context="support"
            conversationId={conversationId}
            onSend={thread.send}
            disabled={!canReply}
            disabledReason={canReply ? undefined : replyBlockedReason}
            placeholder="Trả lời khách hàng…"
          />
        </div>
      </section>

      {conversation && drawerOpen && (
        <button
          type="button"
          aria-label="Đóng thông tin khách hàng"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-black/20 xl:hidden"
        />
      )}
      {conversation && (
        <div
          className={`min-h-0 flex-col border-l border-stone-200 bg-white ${drawerOpen
            ? 'fixed inset-y-0 right-0 z-40 flex w-64 max-w-[85vw] shadow-xl'
            : 'hidden'} xl:static xl:z-auto xl:w-56 xl:max-w-none xl:shrink-0 xl:shadow-none ${contextOpen ? 'xl:flex' : 'xl:hidden'}`}
        >
          {renderContext(conversation)}
        </div>
      )}

      {conversation && dialog === 'transfer' && (
        <StaffPickerDialog
          userId={userId}
          title="Chuyển giao cuộc hội thoại"
          confirmLabel="Chuyển giao"
          reasonRequired
          excludeIds={conversation.assignee?.id ? [conversation.assignee.id] : []}
          onCancel={() => setDialog(null)}
          onConfirm={(staffId, reason) => {
            setDialog(null);
            perform({ type: 'transfer', staffId, reason });
          }}
        />
      )}
      {conversation && dialog === 'assign' && (
        <StaffPickerDialog
          userId={userId}
          title="Phân công nhân viên"
          confirmLabel="Phân công"
          reasonRequired={false}
          excludeIds={conversation.assignee?.id ? [conversation.assignee.id] : []}
          onCancel={() => setDialog(null)}
          onConfirm={(staffId, reason) => {
            setDialog(null);
            perform({ type: 'assign', staffId, reason: reason || undefined });
          }}
        />
      )}
      {conversation && dialog === 'close' && (
        <CloseConversationDialog
          onCancel={() => setDialog(null)}
          onConfirm={(reason) => {
            setDialog(null);
            perform({ type: 'close', reason: reason || undefined });
          }}
        />
      )}
    </div>
  );
}
