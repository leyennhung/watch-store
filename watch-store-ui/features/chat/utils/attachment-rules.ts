import type { AttachmentResourceType } from '@/features/chat/types/chat.type';

/**
 * Giới hạn tệp đính kèm phía giao diện (kiểm tra sớm để phản hồi nhanh).
 * Backend luôn kiểm tra lại (định dạng thực tế, dung lượng, thời lượng) — đây không phải lớp bảo vệ duy nhất.
 * Giá trị khớp với app.chat.attachment ở backend.
 */
export const ATTACHMENT_RULES = {
  image: {
    accept: 'image/jpeg,image/png,image/webp',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxBytes: 5 * 1024 * 1024,
    maxPerMessage: 5,
  },
  video: {
    accept: 'video/mp4,video/webm,video/quicktime',
    mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
    maxBytes: 30 * 1024 * 1024,
    maxDurationSeconds: 60,
    maxPerMessage: 1,
  },
} as const;

export function kindOfFile(file: File): AttachmentResourceType | null {
  if ((ATTACHMENT_RULES.image.mimeTypes as readonly string[]).includes(file.type)) return 'IMAGE';
  if ((ATTACHMENT_RULES.video.mimeTypes as readonly string[]).includes(file.type)) return 'VIDEO';
  return null;
}

/** Đọc thời lượng video từ metadata (không tải toàn bộ video). Trả null nếu trình duyệt không đọc được. */
export function readVideoDuration(objectUrl: string): Promise<number | null> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    let settled = false;
    const finish = (value: number | null) => {
      if (settled) return;
      settled = true;
      video.removeAttribute('src');
      video.load();
      resolve(value);
    };
    video.preload = 'metadata';
    video.muted = true;
    video.onloadedmetadata = () => finish(Number.isFinite(video.duration) ? video.duration : null);
    video.onerror = () => finish(null);
    setTimeout(() => finish(null), 5_000);
    video.src = objectUrl;
  });
}
