'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Loader2, X } from 'lucide-react';

import { useAttachmentUrl } from '@/features/chat/hooks/useAttachmentUrl';
import type { ChatAttachment, ChatContext } from '@/features/chat/types/chat.type';

interface Props {
  userId: string;
  context: ChatContext;
  conversationId: number;
  images: ChatAttachment[];
  startIndex: number;
  onClose: () => void;
}

/** Xem ảnh toàn màn hình; phím Esc để đóng, mũi tên trái/phải để chuyển ảnh. */
export default function AttachmentLightbox({ userId, context, conversationId, images, startIndex, onClose }: Props) {
  const [index, setIndex] = useState(startIndex);
  const current = images[index];
  const { url, isLoading, refresh } = useAttachmentUrl({ userId, context, conversationId, attachmentId: current.id });
  const hasMany = images.length > 1;

  const go = (step: number) => setIndex((i) => (i + step + images.length) % images.length);

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose();
    if (hasMany && event.key === 'ArrowRight') go(1);
    if (hasMany && event.key === 'ArrowLeft') go(-1);
  });

  useEffect(() => {
    const handler = (event: KeyboardEvent) => onKey(event);
    window.addEventListener('keydown', handler);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90" role="dialog" aria-modal="true"
      aria-label="Xem ảnh" onClick={onClose}>
      <button type="button" onClick={onClose} aria-label="Đóng"
        className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
        <X className="h-5 w-5" />
      </button>
      {hasMany && (
        <>
          <button type="button" aria-label="Ảnh trước" onClick={(e) => { e.stopPropagation(); go(-1); }}
            className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"><ChevronLeft className="h-6 w-6" /></button>
          <button type="button" aria-label="Ảnh sau" onClick={(e) => { e.stopPropagation(); go(1); }}
            className="absolute right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"><ChevronRight className="h-6 w-6" /></button>
        </>
      )}
      {isLoading && <Loader2 className="h-6 w-6 animate-spin text-white/70" />}
      {url && (
        // eslint-disable-next-line @next/next/no-img-element -- URL có chữ ký, thời hạn ngắn
        <img src={url} alt={current.originalFilename ?? 'Ảnh đính kèm'} onError={refresh}
          onClick={(e) => e.stopPropagation()} className="max-h-[90vh] max-w-[92vw] object-contain" />
      )}
      {hasMany && <p className="absolute bottom-4 text-xs text-white/70">{index + 1} / {images.length}</p>}
    </div>,
    document.body,
  );
}
