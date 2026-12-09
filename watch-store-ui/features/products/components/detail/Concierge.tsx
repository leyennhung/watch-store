export default function Concierge({ name, image = 'https://cdn.tgdd.vn/Files/2019/07/13/1179294/chinh-dong-ho-co-orient.jpg' }: { name: string; image?: string }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Dịch vụ Concierge</p>
        <h2 className="mt-3 font-display text-4xl leading-tight text-[#0f1f3d]">Kiệt Tác Đồng Hành Cùng Vị Thế</h2>
        <p className="mt-4 text-sm leading-relaxed text-stone-600">
          {name} không chỉ là một chiếc đồng hồ, mà là dấu ấn phong cách. Đội ngũ concierge hỗ trợ bạn từ tư vấn, bảo dưỡng định kỳ đến nâng cấp bộ máy.
        </p>
        <blockquote className="mt-5 border-l-2 border-[#9a7b3c] pl-4 text-sm italic text-stone-600">
          “Một chiếc đồng hồ tốt kể câu chuyện của người đeo nó.”
          <footer className="mt-2 text-xs not-italic"><b className="text-[#0f1f3d]">Lord Alistair Sterling</b> · Khách hàng thân thiết</footer>
        </blockquote>
      </div>
      <div className="aspect-[4/3] overflow-hidden rounded-xl bg-stone-300 shadow-lg">
        <img src={image} alt="Phong cách sống" className="h-full w-full object-cover" />
      </div>
    </section>
  );
}