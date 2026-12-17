export default function CustomerNotes() {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="font-display text-xl text-[#0f1f3d]">Ghi chú nội bộ</h2>
      <div className="mt-3">
        <label htmlFor="customer-internal-note" className="text-sm font-medium text-stone-700">
          Nội dung ghi chú
        </label>
        <textarea
          id="customer-internal-note"
          rows={3}
          placeholder="Sở thích, lưu ý khi giao hàng hoặc nội dung đã trao đổi…"
          className="mt-2 w-full rounded-lg bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#9a7b3c]"
        />
        <button
          type="button"
          // disabled
          className="mt-2 w-full rounded-lg bg-[#0f1f3d] py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          Thêm ghi chú
        </button>
        {/* <p className="mt-2 text-xs text-stone-500">Tính năng lưu ghi chú sẽ được bổ sung sau.</p> */}
      </div>
    </section>
  );
}
