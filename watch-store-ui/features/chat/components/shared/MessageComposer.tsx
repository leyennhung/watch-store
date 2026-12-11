'use client';

import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { SendHorizontal } from 'lucide-react';

interface Props {
  onSend: (content: string) => void;
  disabled?: boolean;
  disabledReason?: string;
  maxLength?: number;
  placeholder?: string;
  /** Cho phép gửi khi chưa có văn bản (ví dụ đã chọn tệp đính kèm). */
  canSendEmpty?: boolean;
  /** Chặn gửi tạm thời (ví dụ tệp đang upload). */
  sendBlocked?: boolean;
  /** Vùng nút chọn tệp và xem trước tệp (Stage đính kèm). */
  toolbar?: ReactNode;
  preview?: ReactNode;
}

/** Ô soạn tin: Enter để gửi, Shift + Enter để xuống dòng. Nội dung không bị xóa nếu bị chặn gửi. */
export default function MessageComposer({
  onSend, disabled, disabledReason, maxLength = 2000, placeholder = 'Nhập tin nhắn…',
  canSendEmpty, sendBlocked, toolbar, preview,
}: Props) {
  const [text, setText] = useState('');
  const trimmed = text.trim();
  const tooLong = text.length > maxLength;
  const canSend = !disabled && !sendBlocked && !tooLong && (trimmed.length > 0 || !!canSendEmpty);

  const submit = () => {
    if (!canSend) return;
    onSend(trimmed);
    setText('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      // Giữ phím Enter (auto-repeat) không được gửi lặp.
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      submit();
    }
  };

  if (disabled && disabledReason) {
    return (
      <div className="shrink-0 border-t border-stone-200 bg-[#fbf8f2] px-3 py-3 text-center text-[11px] text-stone-500">
        {disabledReason}
      </div>
    );
  }

  return (
    <div className="shrink-0 border-t border-stone-200 bg-white">
      {preview}
      <div className="flex items-end gap-2 px-2 py-2">
        {toolbar}
        <label className="sr-only" htmlFor="chat-composer-input">Nội dung tin nhắn</label>
        <textarea
          id="chat-composer-input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          disabled={disabled}
          className="max-h-32 min-h-[38px] flex-1 resize-none rounded-xl border border-stone-300 bg-white px-3 py-2 text-[13px] outline-none [field-sizing:content] focus:border-[#9a7b3c] disabled:bg-stone-50"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!canSend}
          aria-label="Gửi tin nhắn"
          className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-[#0f1f3d] text-white transition-colors hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SendHorizontal size={16} />
        </button>
      </div>
      {text.length > maxLength - 200 && (
        <p className={`px-3 pb-1.5 text-right text-[10px] ${tooLong ? 'text-red-600' : 'text-stone-400'}`}>
          {text.length}/{maxLength}
        </p>
      )}
    </div>
  );
}
