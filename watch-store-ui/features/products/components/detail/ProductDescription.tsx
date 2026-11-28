'use client';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ProductDetail } from '@/features/products/types/product.type';

type Props = {
  product: ProductDetail;
};

export default function ProductDescription({ product }: Props) {
  const [expanded, setExpanded] = useState(false);

  const description = product.description?.trim();

  return (
    <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {/* Phần tiêu đề */}
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9a7b3c]">
            Mô tả chi tiết
          </p>

          <h2 className="mt-3 font-display text-2xl font-semibold text-[#0f1f3d] md:text-2xl">
            Khám phá {product.name}
          </h2>

          {product.shortDescription && (
            <p className="mt-4 text-sm leading-7 text-stone-500 md:text-base">
              {product.shortDescription}
            </p>
          )}

          <div className="mx-auto mt-6 h-[2px] w-16 bg-[#b89a5a]" />
        </div>

        {/* Nội dung Markdown từ database */}
        {description ? (
          <>
            <div className="relative mx-auto w-full max-w-[1050px]">
              <article
                className={`
                  mx-auto w-full max-w-[1050px]
                  overflow-hidden transition-[max-height] duration-500 ease-in-out
                  ${
                    expanded
                      ? 'max-h-none'
                      : 'max-h-[500px]'
                  }
                  prose prose-stone
                  prose-headings:font-semibold
                  prose-headings:text-[#0f1f3d]
                  prose-h2:mt-10 prose-h2:mb-5 prose-h2:text-xl
                  prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-lg
                  prose-p:my-4 prose-p:text-sm prose-p:leading-8 prose-p:text-stone-600
                  prose-strong:text-[#0f1f3d]
                  prose-a:text-[#9a7b3c]
                  prose-li:text-sm prose-li:leading-7
                  prose-ul:my-5
                  prose-ol:my-5
                  prose-img:my-8 prose-img:rounded-2xl
                  prose-blockquote:border-l-[#b89a5a]
                  prose-blockquote:text-stone-600
                  prose-table:text-sm
                  prose-th:bg-[#faf8f3]
                  prose-th:text-[#0f1f3d]
                `}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    img: ({ src, alt }) => {
                      if (!src) return null;

                      return (
                        <img
                          src={src}
                          alt={alt ?? product.name}
                          loading="lazy"
                          className="mx-auto my-8 h-auto w-full max-w-[550px] rounded-2xl object-contain"
                        />
                      );
                    },
                  }}
                >
                  {description}
                </ReactMarkdown>
              </article>

              {/* Hiệu ứng mờ ở cuối nội dung */}
              {!expanded && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/90 to-transparent" />
              )}
            </div>

            {/* Nút xem thêm / rút gọn */}
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-full border border-[#b89a5a] px-6 py-2.5 text-sm font-semibold text-[#9a7b3c] transition-all hover:bg-[#faf8f3]"
              >
                {expanded ? 'Rút gọn' : 'Xem thêm'}

                <svg
                  className={`h-4 w-4 transition-transform duration-300 ${
                    expanded ? 'rotate-180' : ''
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m6 9 6 6 6-6"
                  />
                </svg>
              </button>
            </div>
          </>
        ) : (
          <p className="py-8 text-center text-sm text-stone-500">
            Nội dung mô tả sản phẩm đang được cập nhật.
          </p>
        )}
      </div>
    </section>
  );
}
