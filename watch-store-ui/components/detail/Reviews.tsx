// Dữ liệu mẫu — thay bằng bảng reviews/press của bạn.
const reviews = [
  { q: 'Đường nét tinh tế, bộ máy lộ cơ hoàn thiện đến từng chi tiết nhỏ.', by: 'Excellence in Haute Horlogerie', src: 'Watch Journal' },
  { q: 'Trữ cót ấn tượng và độ chính xác vượt kỳ vọng trong phân khúc.', by: 'Watch Time Magazine', src: 'Bài đánh giá 2026' },
  { q: 'Tiêu chuẩn hoàn thiện Genève hiếm thấy ở một chiếc đồng hồ đeo hằng ngày.', by: 'The Connoisseur Circle', src: 'Bình chọn độc giả' },
];

export default function Reviews() {
  return (
    <section className="border-y border-stone-200 bg-white py-16">
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Tiếng nói chuyên môn</p>
        <h2 className="mt-2 text-center font-display text-3xl text-[#0f1f3d]">Đánh Giá Của Giới Chuyên Môn</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.by} className="rounded-lg border border-stone-200 p-5">
              <div className="text-sm text-[#9a7b3c]" aria-label="5 sao">★★★★★</div>
              <blockquote className="mt-3 text-xs leading-relaxed text-stone-600">“{r.q}”</blockquote>
              <figcaption className="mt-4 text-xs"><b className="block text-[#0f1f3d]">{r.by}</b><span className="text-stone-400">{r.src}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}