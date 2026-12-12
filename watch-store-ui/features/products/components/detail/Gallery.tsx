'use client';

import { useState } from 'react';
import type { ProductImage } from '@/features/products/types/product.type';

type GalleryProps = {
  images: ProductImage[];
  name: string;
  selectedVariantId: number | null;
};

const VISIBLE_COUNT = 4;

export default function Gallery({
  images,
  name,
  selectedVariantId,
}: GalleryProps) {
  // Sắp xếp ảnh theo sortOrder
  const sortedImages = [...images].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );

  // Tìm ảnh thuộc phiên bản đang chọn
  const variantImageIndex =
    selectedVariantId === null
      ? -1
      : sortedImages.findIndex(
          (image) => image.variantId === selectedVariantId
        );

  // Xác định ảnh mặc định
  const initialImageIndex = variantImageIndex >= 0 ? variantImageIndex : 0;
  const initialImage = sortedImages[initialImageIndex];

  // Ảnh chính
  const [selectedImageId, setSelectedImageId] = useState<number | null>(initialImage?.id ?? null);

  // Tính vị trí thumbnail để ảnh phiên bản nằm trong vùng 4 ảnh
  const initialStartIndex = Math.max( 0, initialImageIndex - VISIBLE_COUNT + 1);

  const [startIndex, setStartIndex] = useState(initialStartIndex);

  // Ảnh đang được chọn
  const selectedImage =
    sortedImages.find((image) => image.id === selectedImageId) ??
    sortedImages[0];

  // Giới hạn vị trí thumbnail
  const maxStartIndex = Math.max(0, sortedImages.length - VISIBLE_COUNT);

  // Tối đa 4 ảnh thumbnail
  const visibleImages = sortedImages.slice(startIndex, startIndex + VISIBLE_COUNT);

  // Chuyển thumbnail sang trái
  const showPrevious = () => {
    setStartIndex((current) => Math.max(0, current - 1));
  };

  // Chuyển thumbnail sang phải
  const showNext = () => {
    setStartIndex((current) =>
      Math.min(maxStartIndex, current + 1)
    );
  };

  // Chọn ảnh từ thumbnail
  const selectImage = (image: ProductImage) => {
    setSelectedImageId(image.id);

    const imageIndex = sortedImages.findIndex(
      (item) => item.id === image.id
    );

    if (imageIndex < startIndex) {
      setStartIndex(imageIndex);
    } else if (
      imageIndex >= startIndex + VISIBLE_COUNT
    ) {
      setStartIndex(imageIndex - VISIBLE_COUNT + 1);
    }
  };

  // Không có ảnh
  if (sortedImages.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-stone-200 bg-white">
        <div className="text-center">
          <span className="text-4xl text-stone-300">
            ⌚
          </span>
          <p className="mt-3 text-xs text-stone-400">
            Chưa có hình ảnh sản phẩm
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      {/* Ảnh chính */}
      <div className="relative mx-auto flex aspect-square w-full max-w-[480px] items-center justify-center overflow-hidden rounded-lg border border-stone-100 bg-white p-4">
        {selectedImage && (
          <img
            key={selectedImage.id}
            src={selectedImage.url}
            alt={name}
            className="h-full w-full object-contain transition-opacity duration-300"
            loading="eager"
          />
        )}

        {/* Số thứ tự ảnh */}
        <div className="absolute bottom-3 right-3 rounded bg-white/90 px-3 py-1 text-[10px] text-stone-500 shadow-sm">
          {sortedImages.findIndex(
            (image) => image.id === selectedImage?.id
          ) + 1}{' '}
          / {sortedImages.length}
        </div>
      </div>

      {/* Thumbnail carousel */}
      <div className="mt-3 flex items-center gap-2">
        {/* Nút lùi */}
        <button
          type="button"
          onClick={showPrevious}
          disabled={startIndex === 0}
          aria-label="Xem ảnh trước"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-[#9a7b3c] hover:text-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <span className="text-lg">‹</span>
        </button>

        {/* Danh sách tối đa 4 ảnh */}
        <div className="grid min-w-0 flex-1 grid-cols-4 gap-2 sm:gap-3">
          {visibleImages.map((image, index) => {
            const isActive = selectedImage?.id === image.id;
            const actualIndex = startIndex + index;

            return (
              <button
                key={image.id}
                type="button"
                onClick={() => selectImage(image)}
                aria-label={`Xem ảnh ${actualIndex + 1} của ${name}`}
                aria-pressed={isActive}
                className={
                  'relative aspect-square min-w-0 overflow-hidden rounded-md border bg-white p-1.5 transition-all duration-200 hover:border-[#9a7b3c] sm:p-2 ' +
                  (isActive
                    ? 'border-[#9a7b3c] ring-1 ring-[#9a7b3c]'
                    : 'border-stone-200')
                }
              >
                <img
                  src={image.url}
                  alt={`${name} - ảnh ${actualIndex + 1}`}
                  className="h-full w-full object-contain"
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>

        {/* Nút tiến */}
        <button
          type="button"
          onClick={showNext}
          disabled={startIndex >= maxStartIndex}
          aria-label="Xem ảnh tiếp theo"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-[#9a7b3c] hover:text-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <span className="text-lg">›</span>
        </button>
      </div>

      {/* Số lượng ảnh */}
      <p className="mt-2 text-center text-[10px] text-stone-400">
        {startIndex + 1}–
        {Math.min(
          startIndex + VISIBLE_COUNT,
          sortedImages.length
        )}
        {' / '}
        {sortedImages.length} ảnh
      </p>
    </div>
  );
}
