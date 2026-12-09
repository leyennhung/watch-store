
import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f7f4] px-6">
      <section className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#9a7b3c]">
          HORLOGE Genève
        </p>

        <h1 className="mt-5 font-display text-3xl text-[#0f1f3d]">
          Không có quyền truy cập
        </h1>

        <p className="mt-4 text-sm leading-6 text-stone-500">
          Tài khoản của bạn chưa được cấp quyền truy cập chức năng này.
          Vui lòng liên hệ quản trị viên nếu bạn cho rằng đây là nhầm lẫn.
        </p>

        <Link
          href="/"
          className="mt-7 inline-flex rounded bg-[#0f1f3d] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#1b3156]"
        >
          Về trang chủ
        </Link>
      </section>
    </main>
  );
}
