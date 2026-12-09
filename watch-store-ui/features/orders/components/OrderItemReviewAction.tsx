'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Star, X } from 'lucide-react';
import type { ReviewRating } from '@/features/products/types/product.type';
import { useCreateProductReview } from '../hooks/useCreateProductReview';
import type { OrderItemResponse } from '../types/order.type';

const ratings: ReviewRating[] = [1, 2, 3, 4, 5];

export default function OrderItemReviewAction({ userId, orderId, item }: {
  userId: string;
  orderId: string;
  item: OrderItemResponse;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState<ReviewRating>();
  const [comment, setComment] = useState('');
  const review = useCreateProductReview(userId, orderId, item);
  const reviewed = item.reviewId != null || review.isSuccess;
  const buttonId = `review-item-${item.orderItemId}`;

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  // Chi tiết đơn có thể tải xong sau khi Next.js đã xử lý hash điều hướng.
  useEffect(() => {
    if (window.location.hash === `#${buttonId}`) {
      document.getElementById(buttonId)?.scrollIntoView({ block: 'start' });
    }
  }, [buttonId]);

  if (!item.canReview && !reviewed && !open) return null;

  return (
    <>
      {reviewed ? (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={15} aria-hidden="true" /> Đã đánh giá
        </p>
      ) : item.canReview && (
        <button id={buttonId} type="button" onClick={() => {
          review.reset();
          setOpen(true);
        }}
          className="inline-flex min-h-10 scroll-mt-32 items-center gap-2 rounded-lg bg-[#0f1f3d] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#203556] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a7b3c]">
          <Star size={16} className="fill-[#e3bd70] text-[#e3bd70]" aria-hidden="true" /> Đánh giá sản phẩm
        </button>
      )}
      {open && (
        <dialog ref={dialog} aria-labelledby={titleId} onClose={() => setOpen(false)}
          onCancel={event => { if (review.isPending) event.preventDefault(); }}
          onClick={event => {
            if (event.target === event.currentTarget && !review.isPending) event.currentTarget.close();
          }}
          className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#c8d5e8] bg-white p-0 text-[#0f1f3d] shadow-2xl backdrop:bg-[#09162c]/65 backdrop:backdrop-blur-sm">
          <form onSubmit={event => {
            event.preventDefault();
            if (rating && comment.trim() && item.canReview && !review.isPending) {
              review.mutate({ rating, comment: comment.trim() }, {
                onSuccess: () => dialog.current?.close(),
              });
            }
          }}>
            <header className="flex items-start gap-3 bg-linear-to-br from-[#0f1f3d] to-[#214475] p-5 text-white sm:p-6">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
                <Star size={20} className="fill-[#e3bd70] text-[#e3bd70]" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="font-display text-xl leading-tight sm:text-2xl">Đánh giá sản phẩm</h2>
                <p className="mt-1 break-words text-sm text-blue-100">{item.productName}</p>
              </div>
              <button type="button" aria-label="Đóng" disabled={review.isPending}
                onClick={() => dialog.current?.close()}
                className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/25 text-white hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50">
                <X size={18} aria-hidden="true" />
              </button>
            </header>
            <div className="space-y-5 p-5 sm:p-6">
              <fieldset disabled={review.isPending}>
                <legend className="text-sm font-semibold">Chọn số sao</legend>
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 p-3">
                  {ratings.map(value => (
                    <label key={value} className="cursor-pointer">
                      <input type="radio" name={`${titleId}-rating`} value={value}
                        checked={rating === value} onChange={() => setRating(value)}
                        aria-label={`${value} sao`} className="peer sr-only" required />
                      <span className={`grid size-10 place-items-center rounded-lg border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#214475] ${
                        rating && value <= rating
                          ? 'border-[#dfc181] bg-[#fff7e6]'
                          : 'border-blue-200 bg-white hover:border-[#9a7b3c]'
                      }`}>
                        <Star size={21} aria-hidden="true"
                          className={rating && value <= rating ? 'fill-[#9a7b3c] text-[#9a7b3c]' : 'text-stone-400'} />
                      </span>
                    </label>
                  ))}
                  <span className="text-xs font-medium text-[#214475]" aria-live="polite">
                    {rating ? `${rating}/5 sao` : 'Chưa chọn'}
                  </span>
                </div>
              </fieldset>
              <label className="block text-sm font-semibold">
                Nhận xét
                <textarea required maxLength={1000} rows={4} disabled={review.isPending}
                  value={comment} onChange={event => setComment(event.target.value)}
                  className="mt-2 block w-full resize-y rounded-xl border border-slate-300 bg-slate-50/60 p-3 font-normal focus-visible:border-[#214475] focus-visible:outline-[#214475]" />
                <span className="mt-1 block text-right text-xs font-normal text-stone-500">{comment.length}/1000</span>
              </label>
              {review.isError && <p role="alert" className="rounded-md bg-rose-50 p-3 text-sm text-rose-800">{review.error.message}</p>}
              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                <button type="button" disabled={review.isPending} onClick={() => dialog.current?.close()}
                  className="min-h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50">
                  Đóng
                </button>
                <button type="submit" disabled={!rating || !comment.trim() || !item.canReview || review.isPending}
                  className="min-h-10 rounded-lg bg-[#0f1f3d] px-4 text-sm font-semibold text-white hover:bg-[#203556] disabled:opacity-50">
                  {review.isPending ? 'Đang gửi…' : 'Gửi đánh giá'}
                </button>
              </div>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}
