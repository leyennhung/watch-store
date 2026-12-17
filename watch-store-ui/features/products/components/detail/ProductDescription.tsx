'use client';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ProductDetail } from '@/features/products/types/product.type';

type DescriptionBlock = {
  markdown: string;
  image: { src: string; alt: string } | null;
};

function splitDescription(description: string): DescriptionBlock[] {
  const lines = description.split('\n');
  const blocks: DescriptionBlock[] = [];
  let textLines: string[] = [];
  let image: DescriptionBlock['image'] = null;

  const saveBlock = () => {
    const markdown = textLines.join('\n').trim();
    if (markdown || image) blocks.push({ markdown, image });
    textLines = [];
    image = null;
  };

  for (const line of lines) {
    const imageMatch = line.match(/^\s*!\[([^\]]*)\]\((<?)([^\s)>]+)>?(?:\s+[^)]*)?\)\s*$/);
    if (imageMatch) {
      image = { alt: imageMatch[1], src: imageMatch[3] };
      saveBlock();
    } else {
      textLines.push(line);
    }
  }

  saveBlock();
  return blocks;
}

type Props = {
  product: ProductDetail;
};

export default function ProductDescription({ product }: Props) {
  const [expanded, setExpanded] = useState(false);

  const description = product.description?.trim();
  const descriptionBlocks = description ? splitDescription(description) : [];
  const markdownComponents: Components = {
    img: ({ src, alt }) => {
      if (!src) return null;
      return (
        <img
          src={src}
          alt={alt ?? product.name}
          loading="lazy"
          className="mx-auto h-auto w-full max-w-[220px] rounded-xl border border-stone-200/70 bg-white object-contain p-1.5 sm:max-w-[260px]"
        />
      );
    },
  };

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
            <div className="relative mx-auto w-full max-w-5xl">
              <div
                className={`
                  mx-auto w-full max-w-5xl rounded-2xl border border-stone-200/80
                  bg-stone-50/60 px-5 py-2 shadow-sm sm:px-8 sm:py-3
                  overflow-hidden transition-[max-height] duration-500 ease-in-out
                  ${
                    expanded
                      ? 'max-h-none'
                      : 'max-h-[420px]'
                  }
                  prose prose-stone max-w-none
                  prose-headings:font-display prose-headings:font-semibold
                  prose-headings:text-[#0f1f3d]
                  prose-h2:mt-8 prose-h2:mb-3 prose-h2:text-lg sm:prose-h2:text-xl
                  prose-h3:mt-6 prose-h3:mb-2 prose-h3:text-base sm:prose-h3:text-lg
                  prose-p:my-3 prose-p:text-[13px] prose-p:leading-7 prose-p:text-stone-600 sm:prose-p:text-sm
                  prose-strong:text-[#0f1f3d]
                  prose-a:text-[#9a7b3c]
                  prose-li:text-[13px] prose-li:leading-6 prose-li:text-stone-600 sm:prose-li:text-sm
                  prose-ul:my-4 prose-ol:my-4
                  prose-blockquote:my-5 prose-blockquote:rounded-r-lg prose-blockquote:border-l-2 prose-blockquote:border-l-[#b89a5a] prose-blockquote:bg-white prose-blockquote:px-4 prose-blockquote:py-1
                  prose-blockquote:text-stone-600
                  prose-table:text-xs sm:prose-table:text-sm
                  prose-th:bg-[#f3f0e8]
                  prose-th:text-[#0f1f3d]
                  prose-td:px-3 prose-th:px-3 prose-td:py-2 prose-th:py-2
                `}
              >
                {descriptionBlocks.map((block, index) => (
                  <div
                    key={index}
                    className={`grid gap-4 border-b border-stone-200/70 py-6 last:border-b-0 sm:gap-8 sm:py-8 ${
                      block.image ? 'grid-cols-1 items-center lg:grid-cols-[minmax(0,3fr)_minmax(180px,1fr)]' : 'grid-cols-1'
                    }`}
                  >
                    {block.markdown && (
                      <div className="min-w-0">
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                          {block.markdown}
                        </ReactMarkdown>
                      </div>
                    )}
                    {block.image && (
                      <div className="flex items-center justify-center rounded-xl bg-white/70 p-3 sm:p-4">
                        <img
                          src={block.image.src}
                          alt={block.image.alt || product.name}
                          loading="lazy"
                          className="h-auto max-h-64 w-full max-w-[220px] rounded-lg object-contain sm:max-w-[260px]"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Hiệu ứng mờ ở cuối nội dung */}
              {!expanded && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#fafaf9] via-[#fafaf9]/90 to-transparent" />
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
