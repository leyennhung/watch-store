import { Star } from 'lucide-react';

export default function ReviewStars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} trên 5 sao`} className="inline-flex gap-0.5">
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.min(1, Math.max(0, rating - index)) * 100;
        return (
          <span key={index} className="relative block size-4" aria-hidden="true">
            <Star size={16} className="text-stone-300" />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill}%` }}>
              <Star size={16} className="fill-[#9a7b3c] text-[#9a7b3c]" />
            </span>
          </span>
        );
      })}
    </span>
  );
}
