"use client";

import { useState } from "react";

interface Props {
  minPrice?: number;
  maxPrice?: number;
  onChange: (min?: number, max?: number) => void;
}

const MIN = 0;
const MAX = 20_000_000;
const STEP = 100_000;

// Định dạng giá tiền Việt Nam.
const formatPrice = (value: number) =>
  `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;

// Giới hạn giá trong khoảng cho phép.
const clamp = (value: number) =>
  Math.max(MIN, Math.min(MAX, value));

export default function PriceRangeSlider({
  minPrice,
  maxPrice,
  onChange,
}: Props) {
  // Khởi tạo giá trị từ bộ lọc hiện tại.
  const [range, setRange] = useState(() => {
    const min = clamp(minPrice ?? MIN);
    const max = Math.max(min, clamp(maxPrice ?? MAX));

    return { min, max };
  });

  // Tính vị trí hai đầu kéo.
  const minPercent = ((range.min - MIN) / (MAX - MIN)) * 100;
  const maxPercent = ((range.max - MIN) / (MAX - MIN)) * 100;

  // Thay đổi giá tối thiểu, không gọi API khi đang kéo.
  const handleMinChange = (value: number) => {
    setRange((prev) => ({
      ...prev,
      min: Math.min(clamp(value), prev.max),
    }));
  };

  // Thay đổi giá tối đa, không gọi API khi đang kéo.
  const handleMaxChange = (value: number) => {
    setRange((prev) => ({
      ...prev,
      max: Math.max(clamp(value), prev.min),
    }));
  };

  // Chỉ cập nhật bộ lọc khi thả thanh kéo.
  const commit = () => {
    const nextMin = range.min === MIN ? undefined : range.min;
    const nextMax = range.max === MAX ? undefined : range.max;

    if (
      nextMin === minPrice &&
      nextMax === maxPrice
    ) {
      return;
    }

    onChange(nextMin, nextMax);
  };

  return (
    <div className="w-full space-y-5">
      {/* Giá trị đang chọn */}
      <div className="flex items-center justify-between gap-2 text-[11px] text-stone-600">
        <span>Từ {formatPrice(range.min)}</span>
        <span>Đến {formatPrice(range.max)}</span>
      </div>

      {/* Thanh khoảng giá hai đầu */}
      <div className="relative h-6">
        {/* Thanh nền */}
        <div className="absolute inset-x-0 top-[10px] h-1 rounded-full bg-stone-200" />

        {/* Phần khoảng giá đang chọn */}
        <div
          className="absolute top-[10px] h-1 rounded-full bg-[#9a7b3c]"
          style={{
            left: `${minPercent}%`,
            width: `${maxPercent - minPercent}%`,
          }}
        />

        {/* Đầu kéo giá tối thiểu */}
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={STEP}
          value={range.min}
          aria-label="Giá tối thiểu"
          onChange={(e) =>
            handleMinChange(Number(e.target.value))
          }
          onPointerUp={commit}
          onKeyUp={commit}
          className={`price-range-input absolute inset-0 h-6 w-full appearance-none bg-transparent ${
            range.min >= range.max ? "z-30" : "z-20"
          }`}
        />

        {/* Đầu kéo giá tối đa */}
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={STEP}
          value={range.max}
          aria-label="Giá tối đa"
          onChange={(e) =>
            handleMaxChange(Number(e.target.value))
          }
          onPointerUp={commit}
          onKeyUp={commit}
          className="price-range-input absolute inset-0 z-20 h-6 w-full appearance-none bg-transparent"
        />
      </div>

      <style jsx>{`
        .price-range-input {
          pointer-events: none;
        }

        .price-range-input::-webkit-slider-runnable-track {
          background: transparent;
        }

        .price-range-input::-moz-range-track {
          background: transparent;
        }

        .price-range-input::-webkit-slider-thumb {
          appearance: none;
          pointer-events: auto;
          width: 16px;
          height: 16px;
          border: 2px solid #9a7b3c;
          border-radius: 50%;
          background: white;
          cursor: grab;
        }

        .price-range-input::-moz-range-thumb {
          pointer-events: auto;
          width: 16px;
          height: 16px;
          border: 2px solid #9a7b3c;
          border-radius: 50%;
          background: white;
          cursor: grab;
        }
      `}</style>
    </div>
  );
}