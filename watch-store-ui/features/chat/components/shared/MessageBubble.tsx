'use client';

import { memo, type ReactNode } from 'react';
import { CircleAlert, LoaderCircle } from 'lucide-react';

import ChatAvatar from './ChatAvatar';
import { formatMessageTime } from '@/features/chat/utils/chat-format';
import type { ChatMessage, LocalMessage } from '@/features/chat/types/chat.type';

export type BubbleSide = 'left' | 'right';

interface ServerBubbleProps {
  message: ChatMessage;
  side: BubbleSide;
  showSender: boolean;
  seen: boolean;
  attachments?: ReactNode;
}

/** Tin nhắn đã được server lưu. Nội dung hiển thị dạng văn bản thuần (React tự escape — chống XSS). */
export const ServerMessageBubble = memo(function ServerMessageBubble({ message, side, showSender, seen, attachments }: ServerBubbleProps) {
  if (message.senderType === 'SYSTEM') {
    return (
      <div className="my-2 flex justify-center px-2">
        <p className="max-w-full whitespace-pre-wrap rounded-xl bg-stone-100 px-3 py-1.5 text-center text-[11px] leading-snug text-stone-500 [overflow-wrap:anywhere] sm:max-w-[90%]">
          {message.content}
        </p>
      </div>
    );
  }

  const right = side === 'right';
  return (
    <div className={`flex min-w-0 items-end gap-2 ${right ? 'flex-row-reverse' : ''}`}>
      {!right && (
        <ChatAvatar name={message.sender?.displayName} avatarUrl={message.sender?.avatarUrl}
          support={message.senderType !== 'CUSTOMER'} />
      )}
      <div className={`flex min-w-0 max-w-[78%] flex-col ${right ? 'items-end' : 'items-start'}`}>
        {showSender && message.sender?.displayName && (
          <span className="mb-0.5 px-1 text-[10px] font-medium text-stone-500">{message.sender.displayName}</span>
        )}
        {attachments}
        {message.content && (
          <div className={`max-w-full whitespace-pre-wrap rounded-2xl px-3 py-2 text-[13px] leading-relaxed [overflow-wrap:anywhere] ${right
            ? 'rounded-br-md bg-[#0f1f3d] text-white'
            : 'rounded-bl-md border border-stone-200 bg-white text-stone-800'}`}>
            {message.content}
          </div>
        )}
        <span className="mt-0.5 px-1 text-[10px] text-stone-400">
          {formatMessageTime(message.createdAt)}
          {seen && ' · Đã xem'}
        </span>
      </div>
    </div>
  );
});

interface LocalBubbleProps {
  message: LocalMessage;
  attachments?: ReactNode;
  onRetry: (clientMessageId: string) => void;
  onDiscard: (clientMessageId: string) => void;
}

/** Tin nhắn optimistic: đang gửi hoặc gửi thất bại (cho phép thử lại với cùng clientMessageId). */
export function LocalMessageBubble({ message, attachments, onRetry, onDiscard }: LocalBubbleProps) {
  const failed = message.status === 'failed';
  return (
    <div className="flex min-w-0 flex-row-reverse items-end gap-2">
      <div className="flex min-w-0 max-w-[78%] flex-col items-end">
        {attachments}
        {message.content && (
          <div className={`max-w-full whitespace-pre-wrap rounded-2xl rounded-br-md px-3 py-2 text-[13px] leading-relaxed [overflow-wrap:anywhere] ${failed
            ? 'border border-red-200 bg-red-50 text-red-800'
            : message.status === 'sent' ? 'bg-[#0f1f3d] text-white' : 'bg-[#0f1f3d]/70 text-white'}`}>
            {message.content}
          </div>
        )}
        {failed ? (
          <span className="mt-0.5 flex flex-wrap items-center justify-end gap-x-2 px-1 text-[10px] text-red-600" role="alert">
            <CircleAlert size={11} />
            <span>{message.error ?? 'Gửi thất bại'}</span>
            {message.retryable !== false && (
              <button type="button" className="font-semibold underline" onClick={() => onRetry(message.clientMessageId)}>
                Thử lại
              </button>
            )}
            <button type="button" className="text-stone-500 underline" onClick={() => onDiscard(message.clientMessageId)}>
              Xóa
            </button>
          </span>
        ) : message.status === 'sent' ? (
          <span className="mt-0.5 px-1 text-[10px] text-stone-400">Đã gửi</span>
        ) : (
          <span className="mt-0.5 flex items-center gap-1 px-1 text-[10px] text-stone-400">
            <LoaderCircle size={11} className="animate-spin" /> Đang gửi…
          </span>
        )}
      </div>
    </div>
  );
}
