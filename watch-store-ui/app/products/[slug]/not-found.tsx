
import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#faf8f3] px-4 py-16">
      <div className="mx-auto max-w-lg text-center">
        {/* Mã trạng thái */}
        <p className="font-display text-7xl font-semibold text-[#9a7b3c] md:text-8xl">
          404
        </p>

        {/* Tiêu đề */}
        <h1 className="mt-6 font-display text-2xl font-semibold text-[#0f1f3d] md:text-3xl">
          Sản phẩm không khả dụng
        </h1>

        {/* Thông báo */}
        <p className="mt-4 text-sm leading-7 text-stone-500 md:text-base">
          Sản phẩm bạn đang tìm kiếm không tồn tại hoặc hiện
          không còn được kinh doanh tại HORLOGE.
          Hãy khám phá những mẫu đồng hồ khác trong bộ sưu tập
          của chúng tôi.
        </p>

        {/* Điều hướng */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0f1f3d] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1c3357]"
          >
            Khám phá sản phẩm
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#d8c9ab] px-6 py-3 text-sm font-medium text-[#0f1f3d] transition-colors hover:bg-[#f3f0e9]"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </main>
  );
}
