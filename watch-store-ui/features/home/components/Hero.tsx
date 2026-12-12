import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, BadgeCheck, ShieldCheck, Truck } from 'lucide-react';
import styles from './Hero.module.css';

// Gianello Slate lifestyle image.
const heroImage = 'https://static.wixstatic.com/media/5b840a_4d7409d609e143fd85c7d8d6d268ccca~mv2.png/v1/fill/w_980%2Ch_784%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/5b840a_4d7409d609e143fd85c7d8d6d268ccca~mv2.png';

const trust = [
  { icon: BadgeCheck, title: '100% chính hãng', description: 'Nguồn gốc sản phẩm rõ ràng' },
  { icon: Truck, title: 'Miễn phí vận chuyển', description: 'Giao hàng trên toàn quốc' },
  { icon: ShieldCheck, title: 'Bảo hành uy tín', description: 'Chính sách bảo hành rõ ràng' },
];

export default function Hero() {
  return (
    <section aria-labelledby="home-hero-title" className="bg-[#fbf8f2] px-4 pb-8 pt-5 sm:px-6 md:pt-8">
      <div className="mx-auto max-w-6xl">
        <div className="isolate grid overflow-hidden rounded-[1.75rem] bg-[#0b1730] md:min-h-[490px] md:grid-cols-2 lg:min-h-[530px]">
          <div className="relative z-10 flex flex-col justify-center bg-[radial-gradient(ellipse_at_top_left,#233858_0%,#0b1730_72%)] px-6 pb-7 pt-10 sm:px-10 md:py-12 lg:px-14">
            <div className={styles.copy}>
              <div aria-hidden="true" className="mb-5 h-px w-12 bg-[#d7b97d] sm:mb-7" />
              <h1 id="home-hero-title" className="max-w-[12ch] font-display text-[clamp(2.5rem,5.6vw,4.9rem)] leading-[1.04] tracking-tight text-white">
                Đồng hồ cho <em className="text-[#e5c98e]">phong cách riêng</em>
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-200 sm:text-base">
                Khám phá những thiết kế từ cổ điển đến hiện đại và chọn chiếc đồng hồ hợp với bạn.
              </p>
              <Link href="/products"
                className="group mt-7 inline-flex min-h-11 items-center gap-3 rounded-full bg-[#e5c98e] px-5 py-3 text-sm font-semibold text-[#0b1730] transition-colors hover:bg-[#f1dbaf] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e5c98e]">
                Khám phá đồng hồ
                <ArrowUpRight size={17} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="relative isolate aspect-[5/4] overflow-hidden bg-[#d7c8b5] md:aspect-auto">
            <Image src={heroImage} alt="Đồng hồ dây da nâu trên cổ tay cạnh tách cà phê" fill
              sizes="(min-width: 1152px) 576px, (min-width: 768px) 50vw, 100vw"
              fetchPriority="high" loading="eager" unoptimized
              className={styles.image + ' object-cover object-center'} />
          </div>
        </div>

        <ul className="mt-4 grid divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {trust.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#e5c98e]/50 bg-[#fbf8f2] text-[#77571e]">
                <Icon size={19} strokeWidth={1.65} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0f1f3d]">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-600">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
