'use client';

import { useState } from 'react';
import { ImageOff, Loader2, Play, RotateCcw } from 'lucide-react';

import { useAttachmentUrl } from '@/features/chat/hooks/useAttachmentUrl';
import type { ChatAttachment, ChatContext, LocalAttachmentRef } from '@/features/chat/types/chat.type';
import { formatDuration, formatFileSize } from '@/features/chat/utils/chat-format';
import AttachmentLightbox from './AttachmentLightbox';

interface Props {
  userId: string;
  context: ChatContext;
  conversationId: number;
  attachments: ChatAttachment[];
}

/**
 * Ảnh/video trong một tin nhắn. URL xem được xin từ backend (có thời hạn, kiểm tra quyền),
 * tự xin lại khi hết hạn hoặc tải lỗi. Ảnh tải lười; video không tự phát và chỉ tải khi người dùng bấm phát.
 */
export default function MessageAttachments({ userId, context, conversationId, attachments }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const images = attachments.filter((a) => a.resourceType === 'IMAGE');
  const videos = attachments.filter((a) => a.resourceType === 'VIDEO');
  const common = { userId, context, conversationId };

  return (
    <div className="mb-1 space-y-1">
      {images.length > 0 && (
        <div className={`grid gap-1 ${images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {images.map((image, index) => (
            <ImageTile key={image.id} {...common} attachment={image} single={images.length === 1} onOpen={() => setLightboxIndex(index)} />
          ))}
        </div>
      )}
      {videos.map((video) => <VideoTile key={video.id} {...common} attachment={video} />)}
      {lightboxIndex !== null && (
        <AttachmentLightbox {...common} images={images} startIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
    </div>
  );
}

interface TileProps {
  userId: string;
  context: ChatContext;
  conversationId: number;
  attachment: ChatAttachment;
}

function Unavailable({ onRetry, label }: { onRetry?: () => void; label: string }) {
  return (
    <div className="flex h-full min-h-24 w-full flex-col items-center justify-center gap-1 bg-stone-100 p-2 text-center text-[10px] text-stone-500">
      <ImageOff className="h-4 w-4" />
      <span>{label}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-semibold text-[#7a5f28] underline">
          <RotateCcw className="h-3 w-3" />Tải lại
        </button>
      )}
    </div>
  );
}

function ImageTile({ attachment, single, onOpen, ...params }: TileProps & { single: boolean; onOpen: () => void }) {
  const { url, denied, isLoading, isError, refresh } = useAttachmentUrl({ ...params, attachmentId: attachment.id });
  const ratio = attachment.width && attachment.height ? `${attachment.width} / ${attachment.height}` : '1 / 1';

  return (
    <div className="overflow-hidden rounded-lg bg-stone-100" style={{ aspectRatio: single ? ratio : '1 / 1', maxHeight: 260 }}>
      {isLoading && <div className="flex h-full min-h-24 items-center justify-center"><Loader2 className="h-4 w-4 animate-spin text-stone-400" /></div>}
      {denied && <Unavailable label="Không thể xem tệp này" />}
      {isError && <Unavailable label="Không tải được ảnh" onRetry={refresh} />}
      {url && (
        <button type="button" onClick={onOpen} className="block h-full w-full" aria-label="Xem ảnh kích thước đầy đủ">
          {/* eslint-disable-next-line @next/next/no-img-element -- URL có chữ ký, thời hạn ngắn; không qua tối ưu ảnh của Next */}
          <img src={url} alt={attachment.originalFilename ?? 'Ảnh đính kèm'} loading="lazy" decoding="async"
            className="h-full w-full object-cover" onError={refresh} />
        </button>
      )}
    </div>
  );
}

function VideoTile({ attachment, ...params }: TileProps) {
  // Chỉ xin URL khi người dùng muốn phát, để không tải video không cần thiết.
  const [requested, setRequested] = useState(false);
  const { url, denied, isLoading, isError, refresh } = useAttachmentUrl({ ...params, attachmentId: attachment.id, enabled: requested });
  const meta = [formatDuration(attachment.durationSeconds), formatFileSize(attachment.sizeBytes)].filter(Boolean).join(' · ');

  if (!requested) {
    return (
      <button type="button" onClick={() => setRequested(true)}
        className="flex w-full min-w-48 items-center gap-3 rounded-lg bg-stone-900 px-3 py-4 text-left text-white">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><Play className="h-4 w-4" /></span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium">{attachment.originalFilename ?? 'Video'}</span>
          <span className="block text-[10px] text-white/70">{meta}</span>
        </span>
      </button>
    );
  }
  return (
    <div className="overflow-hidden rounded-lg bg-black">
      {isLoading && <div className="flex h-32 items-center justify-center"><Loader2 className="h-4 w-4 animate-spin text-white/70" /></div>}
      {denied && <Unavailable label="Không thể xem video này" />}
      {isError && <Unavailable label="Không tải được video" onRetry={refresh} />}
      {url && (
        <video src={url} controls preload="metadata" playsInline className="max-h-72 w-full" onError={refresh}>
          Trình duyệt không hỗ trợ phát video.
        </video>
      )}
    </div>
  );
}

/** Tệp của tin nhắn đang gửi (chưa có URL từ server): chỉ hiển thị tên và dung lượng. */
export function LocalAttachmentSummary({ attachments }: { attachments: LocalAttachmentRef[] }) {
  if (attachments.length === 0) return null;
  const images = attachments.filter((a) => a.resourceType === 'IMAGE').length;
  const videos = attachments.length - images;
  const label = [images > 0 ? `${images} ảnh` : null, videos > 0 ? `${videos} video` : null].filter(Boolean).join(', ');
  return <p className="mb-1 rounded bg-white/15 px-2 py-1 text-[11px]">Đính kèm: {label}</p>;
}
