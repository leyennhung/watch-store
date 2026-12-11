'use client';

import { useRef, type ChangeEvent } from 'react';
import { ImagePlus, Loader2, RotateCcw, Video, X } from 'lucide-react';

import type { DraftItem, useAttachmentDraft } from '@/features/chat/hooks/useAttachmentDraft';
import { ATTACHMENT_RULES } from '@/features/chat/utils/attachment-rules';
import { formatFileSize } from '@/features/chat/utils/chat-format';

type Draft = ReturnType<typeof useAttachmentDraft>;

/** Nút chọn ảnh (nhiều tệp) và video (một tệp) đặt cạnh ô soạn tin. */
export function AttachmentPickerButtons({ draft, disabled }: { draft: Draft; disabled?: boolean }) {
  const imageInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const blocked = disabled || !draft.canAttach;
  const title = draft.canAttach ? undefined : 'Gửi tin nhắn đầu tiên để có thể đính kèm ảnh, video';

  const onPick = (kind: 'IMAGE' | 'VIDEO') => (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length > 0) void draft.addFiles(files, kind);
  };

  const buttonClass = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-stone-100 hover:text-[#7a5f28] disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div className="flex items-center">
      <input ref={imageInput} type="file" accept={ATTACHMENT_RULES.image.accept} multiple hidden onChange={onPick('IMAGE')} />
      <input ref={videoInput} type="file" accept={ATTACHMENT_RULES.video.accept} hidden onChange={onPick('VIDEO')} />
      <button type="button" className={buttonClass} disabled={blocked} title={title ?? 'Gửi ảnh (tối đa 5 ảnh, 5 MB/ảnh)'}
        aria-label="Đính kèm ảnh" onClick={() => imageInput.current?.click()}>
        <ImagePlus className="h-4 w-4" />
      </button>
      <button type="button" className={buttonClass} disabled={blocked} title={title ?? 'Gửi video (1 video, tối đa 30 MB, 60 giây)'}
        aria-label="Đính kèm video" onClick={() => videoInput.current?.click()}>
        <Video className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Khu vực xem trước tệp đã chọn: trạng thái upload, tiến trình, xóa và thử lại. */
export function AttachmentDraftPreview({ draft }: { draft: Draft }) {
  if (draft.items.length === 0 && !draft.notice) return null;
  return (
    <div className="space-y-2 border-b border-stone-100 px-3 pt-2 pb-2">
      {draft.notice && (
        <div className="flex items-start justify-between gap-2 rounded-md bg-amber-50 px-2 py-1.5 text-[11px] text-amber-800" role="alert">
          <span>{draft.notice}</span>
          <button type="button" onClick={draft.dismissNotice} aria-label="Đóng thông báo"><X className="h-3 w-3" /></button>
        </div>
      )}
      {draft.items.length > 0 && (
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {draft.items.map((item) => (
            <DraftTile key={item.key} item={item} onRemove={() => draft.remove(item.key)} onRetry={() => draft.retry(item.key)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function DraftTile({ item, onRemove, onRetry }: { item: DraftItem; onRemove: () => void; onRetry: () => void }) {
  const statusText = item.status === 'uploading' ? `Đang tải ${item.progress}%`
    : item.status === 'uploaded' ? 'Sẵn sàng' : (item.error ?? 'Lỗi tải lên');
  return (
    <li className="relative w-20 shrink-0" title={`${item.file.name} · ${formatFileSize(item.file.size)}`}>
      <div className="relative h-20 w-20 overflow-hidden rounded-md border border-stone-200 bg-stone-100">
        {item.kind === 'IMAGE'
          // eslint-disable-next-line @next/next/no-img-element -- object URL cục bộ, next/image không áp dụng
          ? <img src={item.previewUrl} alt={item.file.name} className="h-full w-full object-cover" />
          : <video src={item.previewUrl} muted preload="metadata" className="h-full w-full object-cover" />}
        {item.status === 'uploading' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <Loader2 className="h-5 w-5 animate-spin text-white" />
          </div>
        )}
        {item.status === 'failed' && (
          <button type="button" onClick={onRetry} aria-label={`Thử tải lại ${item.file.name}`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-red-900/60 text-[10px] font-semibold text-white">
            <RotateCcw className="h-4 w-4" />Thử lại
          </button>
        )}
        {item.status === 'uploading' && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/40">
            <div className="h-full bg-[#9a7b3c] transition-[width]" style={{ width: `${item.progress}%` }} />
          </div>
        )}
      </div>
      <button type="button" onClick={onRemove} aria-label={`Bỏ ${item.file.name}`}
        className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-stone-800 text-white shadow">
        <X className="h-3 w-3" />
      </button>
      <p className={`mt-0.5 truncate text-[10px] ${item.status === 'failed' ? 'text-red-600' : 'text-stone-500'}`} title={statusText}>
        {statusText}
      </p>
    </li>
  );
}
