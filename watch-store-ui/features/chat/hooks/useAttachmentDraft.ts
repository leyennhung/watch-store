'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { chatAttachmentService } from '@/features/chat/services/chat-attachment.service';
import { chatService } from '@/features/chat/services/chat.service';
import type { AttachmentResourceType, ChatContext, LocalAttachmentRef } from '@/features/chat/types/chat.type';
import { getChatErrorMessage } from '@/features/chat/utils/chat-error';
import { ATTACHMENT_RULES, kindOfFile, readVideoDuration } from '@/features/chat/utils/attachment-rules';

export type DraftItemStatus = 'uploading' | 'uploaded' | 'failed';

export interface DraftItem {
  key: string;
  file: File;
  kind: AttachmentResourceType;
  previewUrl: string;
  status: DraftItemStatus;
  progress: number;
  attachmentId?: number;
  error?: string;
}

interface Options {
  context: ChatContext;
  conversationId: number | null;
}

let keySeq = 0;

/**
 * Quản lý các tệp đang chọn trong ô soạn tin: kiểm tra sớm, upload ngay khi chọn (có tiến trình),
 * thử lại khi lỗi, xóa trước khi gửi và thu hồi object URL khi không còn dùng.
 * Upload lỗi không ảnh hưởng việc gửi tin nhắn văn bản.
 */
export function useAttachmentDraft({ context, conversationId }: Options) {
  const [items, setItems] = useState<DraftItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const controllers = useRef(new Map<string, AbortController>());
  const objectUrls = useRef(new Set<string>());
  const uploadedIds = useRef(new Map<string, number>());

  const patch = useCallback((key: string, changes: Partial<DraftItem>) => {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  }, []);

  const startUpload = useCallback((item: DraftItem) => {
    if (conversationId === null) return;
    const controller = new AbortController();
    controllers.current.set(item.key, controller);
    patch(item.key, { status: 'uploading', progress: 0, error: undefined });
    chatAttachmentService.upload({
      context,
      conversationId,
      file: item.file,
      signal: controller.signal,
      onProgress: (progress) => patch(item.key, { progress }),
      refreshSession: () => (context === 'customer' ? chatService.getCustomerUnreadCount() : chatService.getStats()),
    }).then((saved) => {
      controllers.current.delete(item.key);
      uploadedIds.current.set(item.key, saved.id);
      patch(item.key, { status: 'uploaded', progress: 100, attachmentId: saved.id });
    }).catch((error: unknown) => {
      controllers.current.delete(item.key);
      if (error instanceof DOMException && error.name === 'AbortError') return;
      patch(item.key, { status: 'failed', error: getChatErrorMessage(error) });
    });
  }, [context, conversationId, patch]);

  const releaseItem = useCallback((key: string, previewUrl: string, cancelOnServer: boolean) => {
    controllers.current.get(key)?.abort();
    controllers.current.delete(key);
    const attachmentId = uploadedIds.current.get(key);
    uploadedIds.current.delete(key);
    if (cancelOnServer && attachmentId !== undefined) {
      // Không chặn giao diện; nếu lỗi, job dọn dẹp phía server sẽ xử lý tệp quá hạn.
      void chatAttachmentService.cancel(context, attachmentId).catch(() => undefined);
    }
    URL.revokeObjectURL(previewUrl);
    objectUrls.current.delete(previewUrl);
  }, [context]);

  /** Thêm tệp người dùng chọn; tệp sai định dạng/quá giới hạn bị từ chối kèm thông báo. */
  const addFiles = useCallback(async (files: File[], expected: AttachmentResourceType) => {
    setNotice(null);
    const current = items;
    const hasImages = current.some((i) => i.kind === 'IMAGE');
    const hasVideo = current.some((i) => i.kind === 'VIDEO');
    if ((expected === 'VIDEO' && hasImages) || (expected === 'IMAGE' && hasVideo)) {
      setNotice('Mỗi tin nhắn chỉ gồm ảnh hoặc một video, không gửi chung.');
      return;
    }
    const rules = expected === 'IMAGE' ? ATTACHMENT_RULES.image : ATTACHMENT_RULES.video;
    const room = rules.maxPerMessage - current.length;
    if (room <= 0) {
      setNotice(expected === 'IMAGE' ? 'Tối đa 5 ảnh mỗi tin nhắn.' : 'Tối đa 1 video mỗi tin nhắn.');
      return;
    }
    const accepted: DraftItem[] = [];
    const problems: string[] = [];
    for (const file of files) {
      if (accepted.length >= room) {
        problems.push(expected === 'IMAGE' ? 'Chỉ giữ tối đa 5 ảnh.' : 'Chỉ gửi được 1 video.');
        break;
      }
      if (kindOfFile(file) !== expected) {
        problems.push(`${file.name}: định dạng không được hỗ trợ.`);
        continue;
      }
      if (file.size === 0) {
        problems.push(`${file.name}: tệp rỗng.`);
        continue;
      }
      if (file.size > rules.maxBytes) {
        problems.push(`${file.name}: vượt quá ${Math.round(rules.maxBytes / 1024 / 1024)} MB.`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      objectUrls.current.add(previewUrl);
      if (expected === 'VIDEO') {
        const duration = await readVideoDuration(previewUrl);
        if (duration !== null && duration > ATTACHMENT_RULES.video.maxDurationSeconds) {
          URL.revokeObjectURL(previewUrl);
          objectUrls.current.delete(previewUrl);
          problems.push(`${file.name}: video dài hơn ${ATTACHMENT_RULES.video.maxDurationSeconds} giây.`);
          continue;
        }
      }
      keySeq += 1;
      accepted.push({ key: `att-${keySeq}`, file, kind: expected, previewUrl, status: 'uploading', progress: 0 });
    }
    if (problems.length > 0) setNotice(problems.join(' '));
    if (accepted.length === 0) return;
    setItems((prev) => [...prev, ...accepted]);
    accepted.forEach(startUpload);
  }, [items, startUpload]);

  const remove = useCallback((key: string) => {
    const target = items.find((i) => i.key === key);
    if (!target) return;
    releaseItem(target.key, target.previewUrl, true);
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, [items, releaseItem]);

  const retry = useCallback((key: string) => {
    const target = items.find((i) => i.key === key);
    if (target && target.status === 'failed') startUpload(target);
  }, [items, startUpload]);

  /**
   * Lấy các tệp đã upload xong để gửi kèm tin nhắn và làm trống khu vực soạn.
   * Tệp đã gửi đi không bị hủy trên server; chỉ object URL xem trước được thu hồi.
   */
  const takeForSend = useCallback((): LocalAttachmentRef[] => {
    const refs: LocalAttachmentRef[] = items
      .filter((i) => i.status === 'uploaded' && i.attachmentId !== undefined)
      .map((i) => ({ id: i.attachmentId as number, resourceType: i.kind, originalFilename: i.file.name, sizeBytes: i.file.size }));
    items.forEach((i) => releaseItem(i.key, i.previewUrl, false));
    setItems([]);
    setNotice(null);
    return refs;
  }, [items, releaseItem]);

  useEffect(() => {
    const activeControllers = controllers.current;
    const urls = objectUrls.current;
    const pendingIds = uploadedIds.current;
    return () => {
      activeControllers.forEach((c) => c.abort());
      activeControllers.clear();
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
      // Tệp đã upload nhưng chưa gửi: hủy để không chiếm hạn mức; server vẫn tự dọn nếu lời gọi này thất bại.
      pendingIds.forEach((id) => void chatAttachmentService.cancel(context, id).catch(() => undefined));
      pendingIds.clear();
    };
  }, [context]);

  return {
    items,
    notice,
    dismissNotice: () => setNotice(null),
    addFiles,
    remove,
    retry,
    takeForSend,
    isUploading: items.some((i) => i.status === 'uploading'),
    hasFailed: items.some((i) => i.status === 'failed'),
    uploadedCount: items.filter((i) => i.status === 'uploaded').length,
    canAttach: conversationId !== null,
  };
}
