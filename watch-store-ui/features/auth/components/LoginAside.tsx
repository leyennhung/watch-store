import { PhoneIcon } from './icons';

export default function LoginAside({ image, alt }: { image: string; alt: string }) {
  return (
    <aside className="flex flex-col bg-gradient-to-b from-[#f7f2e8] to-[#efeadf] p-8 md:p-10">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8a6a25]">
        <span>Horloge Genève</span>
        <span className="rounded-full bg-stone-200/70 px-3 py-1 text-stone-600">● Manufacture 1892</span>
      </div>
      <span className="mt-4 inline-block w-fit rounded-full bg-stone-200/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-600">
        ✓ Bảo vệ độc bản
      </span>
      <h2 className="mt-3 font-display text-3xl text-[#0f1f3d] md:text-4xl">Calibre H-88 Squelette</h2>

      <div className="mt-6 rounded-2xl bg-white p-2 shadow-lg">
        <img src={image} alt={alt} className="aspect-square w-full rounded-xl object-cover" />
      </div>

      <blockquote className="mx-auto mt-6 max-w-xs text-center font-display text-lg italic leading-relaxed text-stone-600">
        “Thời gian là báu vật vô giá. Chào mừng quý khách trở về không gian riêng tư của những kiệt tác.”
      </blockquote>

      <div className="mt-auto flex items-center gap-3 rounded-lg bg-white/60 p-3 pt-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f6dfa6] text-[#8a6a25]">☺</span>
        <span className="flex-1 text-xs">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-stone-500">Concierge riêng 24/7</span>
          <a href="tel:+41228199000" className="font-semibold text-[#0f1f3d]">+41 22 819 9000</a>
        </span>
        <a href="tel:+41228199000" aria-label="Gọi concierge" className="flex h-9 w-9 items-center justify-center rounded-lg bg-black text-white"><PhoneIcon /></a>
      </div>
    </aside>
  );
}