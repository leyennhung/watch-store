'use client';

import { useAttachmentDraft } from '@/features/chat/hooks/useAttachmentDraft';
import type { ChatContext, LocalAttachmentRef } from '@/features/chat/types/chat.type';
import { AttachmentDraftPreview, AttachmentPickerButtons } from './AttachmentDraftControls';
import MessageComposer from './MessageComposer';

interface Props {
  context: ChatContext;
  /** null khi khách chưa có hội thoại: chỉ gửi được văn bản (tin đầu tiên tạo hội thoại). */
  conversationId: number | null;
  onSend: (input: { content?: string; attachments: LocalAttachmentRef[] }) => void;
  disabled?: boolean;
  disabledReason?: string;
  placeholder?: string;
}

/**
 * Ô soạn tin có đính kèm ảnh/video. Không cho gửi khi còn tệp đang tải hoặc tải lỗi
 * (người dùng thử lại hoặc bỏ tệp đó); văn bản vẫn gửi được khi không chọn tệp nào.
 */
export default function AttachmentComposer({ context, conversationId, onSend, disabled, disabledReason, placeholder }: Props) {
  const draft = useAttachmentDraft({ context, conversationId });

  return (
    <MessageComposer
      disabled={disabled}
      disabledReason={disabledReason}
      placeholder={placeholder}
      canSendEmpty={draft.uploadedCount > 0}
      sendBlocked={draft.isUploading || draft.hasFailed}
      toolbar={<AttachmentPickerButtons draft={draft} disabled={disabled} />}
      preview={<AttachmentDraftPreview draft={draft} />}
      onSend={(content) => {
        const attachments = draft.takeForSend();
        onSend({ content: content || undefined, attachments });
      }}
    />
  );
}
