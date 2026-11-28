import Link from 'next/link';

export default function CartEmpty() {
  return (
    <div className="mx-auto my-12 max-w-xl
                    rounded-xl border border-dashed
                    border-stone-300 bg-white p-12
                    text-center">
      <div className="mx-auto mb-5 flex h-16 w-16
                      items-center justify-center
                      rounded-full bg-[#f6f2e9]
                      text-[#9a7b3c]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 7h12l2 14H4L6 7Z" />
          <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        </svg>
      </div>

      <h2 className="font-display text-2xl
                     text-[#0f1f3d]">
        Giỏ hàng đang trống
      </h2>

      <p className="mt-2 text-sm text-stone-500">
        Hãy khám phá bộ sưu tập và lựa chọn
        chiếc đồng hồ phù hợp với bạn.
      </p>

      <div className="mt-6 flex flex-wrap
                      justify-center gap-3
                      text-xs font-medium">
        <Link
          href="/search"
          className="rounded bg-[#0f1f3d]
                     px-5 py-3 text-white
                     hover:bg-[#16305c]"
        >
          Khám phá bộ sưu tập
        </Link>

        <Link
          href="/wishlist"
          className="rounded border border-stone-300
                     px-5 py-3 hover:bg-stone-50"
        >
          Xem yêu thích
        </Link>
      </div>
    </div>
  );
}