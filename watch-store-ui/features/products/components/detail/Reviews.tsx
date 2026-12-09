'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronRight, MessageSquareText, ShieldCheck, X } from 'lucide-react';
import { useProductReviewList, useProductReviewPreview } from '../../hooks/useProductReviews';
import type { ProductReview, ReviewRating } from '../../types/product.type';
import ReviewStars from './ReviewStars';

const ratingFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

function ProductReviewCard({ review, preview = false }: {
  review: ProductReview;
  preview?: boolean;
}) {
  const createdAt = new Date(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(review.createdAt)
    ? review.createdAt : `${review.createdAt}+07:00`);

  return (
    <article className="min-w-0 rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="break-words text-sm font-semibold text-[#0f1f3d]">{review.authorName}</h3>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#80632e]">
            <ShieldCheck size={13} aria-hidden="true" /> Đã mua hàng
          </p>
        </div>
        {!Number.isNaN(createdAt.getTime()) && (
          <time dateTime={review.createdAt} className="text-xs text-stone-500">
            {dateFormat.format(createdAt)}
          </time>
        )}
      </div>
      <div className="mt-3"><ReviewStars rating={review.rating} /></div>
      <p className={`mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-700 ${preview ? 'line-clamp-3' : ''}`}>
        {review.comment}
      </p>
    </article>
  );
}

export default function Reviews({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const preview = useProductReviewPreview(slug);
  const summary = preview.data;

  return (
    <section aria-labelledby="product-reviews-title" className="border-y border-stone-200 bg-[#faf8f3] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="product-reviews-title" className="font-display text-2xl text-[#0f1f3d] sm:text-3xl">
              Đánh giá của khách hàng
            </h2>
            {summary && summary.totalReviews > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                <strong className="text-lg text-[#0f1f3d]">{ratingFormat.format(summary.averageRating)}/5</strong>
                <ReviewStars rating={summary.averageRating} />
                <span className="text-sm text-stone-600">{summary.totalReviews} đánh giá</span>
              </div>
            )}
          </div>
          {!!summary?.totalReviews && (
            <button type="button" onClick={() => setOpen(true)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#d9caa8] bg-white px-4 text-sm font-semibold text-[#0f1f3d] transition hover:bg-[#f2ead8]">
              Xem thêm <ChevronRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        {preview.isPending && <p role="status" className="mt-5 text-sm text-stone-600">Đang tải đánh giá…</p>}
        {preview.isError && !summary && (
          <p role="alert" className="mt-5 text-sm text-stone-700">
            Không tải được đánh giá.{' '}
            <button type="button" onClick={() => void preview.refetch()} className="font-semibold underline">Thử lại</button>
          </p>
        )}
        {summary?.totalReviews === 0 && (
          <p className="mt-5 flex items-center gap-2 text-sm text-stone-600">
            <MessageSquareText size={17} aria-hidden="true" /> Sản phẩm chưa có đánh giá.
          </p>
        )}
        {!!summary?.data.length && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.data.map(review => <ProductReviewCard key={review.reviewId} review={review} preview />)}
          </div>
        )}
      </div>
      {open && summary && (
        <ProductReviewsDialog slug={slug} average={summary.averageRating} total={summary.totalReviews}
          onClose={() => setOpen(false)} />
      )}
    </section>
  );
}

const reviewFilters: ReadonlyArray<ReviewRating | undefined> = [undefined, 5, 4, 3, 2, 1];

function ProductReviewsDialog({ slug, average, total, onClose }: {
  slug: string;
  average: number;
  total: number;
  onClose: () => void;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const listContainer = useRef<HTMLDivElement>(null);
  const [rating, setRating] = useState<ReviewRating>();
  const list = useProductReviewList(slug, rating);
  const rows = list.data?.pages.flatMap(page => page.data) ?? [];

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border border-[#c8d5e8] bg-white p-0 text-[#0f1f3d] shadow-2xl backdrop:bg-[#09162c]/65 backdrop:backdrop-blur-sm">
      <div className="flex max-h-[85dvh] flex-col">
        <header className="shrink-0 bg-linear-to-br from-[#0f1f3d] to-[#214475] p-4 text-white sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
                <MessageSquareText size={19} className="text-[#e3bd70]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id={titleId} className="font-display text-xl sm:text-2xl">Đánh giá sản phẩm</h2>
                <p className="mt-1 text-sm text-blue-100">
                  <strong className="text-[#f4d69f]">{ratingFormat.format(average)}/5</strong>
                  {' · '}{total} đánh giá
                </p>
              </div>
            </div>
            <button type="button" aria-label="Đóng đánh giá" onClick={() => dialog.current?.close()}
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/25 text-white hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>
        <div className="flex shrink-0 flex-wrap gap-2 border-b border-blue-100 bg-blue-50 px-4 py-3 sm:px-6" role="group" aria-label="Lọc theo số sao">
          {reviewFilters.map(value => (
            <button key={value ?? 'all'} type="button" aria-pressed={rating === value}
              onClick={() => {
                setRating(value);
                if (listContainer.current) listContainer.current.scrollTop = 0;
              }}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${rating === value
                ? 'border-[#214475] bg-[#214475] text-white'
                : 'border-blue-200 bg-white text-[#0f1f3d] hover:border-[#214475]'}`}>
              {value === undefined ? 'Tất cả' : `${value} sao`}
            </button>
          ))}
        </div>
        <div ref={listContainer} className="min-h-32 space-y-3 overflow-y-auto overscroll-contain bg-slate-50 p-4 sm:px-6">
          {list.isPending && <p role="status" className="text-sm text-stone-600">Đang tải đánh giá…</p>}
          {rows.map(review => <ProductReviewCard key={review.reviewId} review={review} />)}
          {list.isSuccess && rows.length === 0 && (
            <p className="rounded-lg bg-stone-50 p-4 text-center text-sm text-stone-600">
              Chưa có đánh giá {rating ? `${rating} sao` : 'cho sản phẩm này'}.
            </p>
          )}
          {list.isError && (
            <p role="alert" className="text-sm text-stone-700">
              Không tải được đánh giá.{' '}
              <button type="button" className="font-semibold underline"
                onClick={() => void (list.isFetchNextPageError ? list.fetchNextPage() : list.refetch())}>
                Thử lại
              </button>
            </p>
          )}
          {list.hasNextPage && !list.isFetchNextPageError && (
            <div className="flex justify-center pt-2">
              <button type="button" disabled={list.isFetching}
                onClick={() => void list.fetchNextPage()}
                className="min-h-10 rounded-lg bg-[#0f1f3d] px-5 text-sm font-semibold text-white hover:bg-[#214475] disabled:opacity-50">
                {list.isFetchingNextPage ? 'Đang tải…' : 'Xem thêm'}
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
