import { PhoneIcon } from './icons';

export default function LoginAside({ image, alt }: { image: string; alt: string }) {
  return (
    <aside className="flex flex-col bg-stone-100 p-8 md:p-10">
      <p className="text-sm font-semibold tracking-wide text-stone-900">HORLOGE</p>
      <h2 className="mt-3 text-2xl font-semibold text-stone-900">Chào mừng bạn quay lại</h2>
      <p className="mt-2 text-sm text-stone-600">
        Đăng nhập để xem đơn hàng và mua đồng hồ nhanh hơn.
      </p>

      <img
        src={image}
        alt={alt}
        className="mt-6 aspect-square w-full rounded-lg object-cover"
      />

      <div className="mt-auto flex items-center gap-3 pt-6">
        <div className="flex-1 text-sm">
          <p className="text-stone-500">Cần hỗ trợ? Gọi cho chúng tôi</p>
          <a href="tel:+41228199000" className="font-semibold text-stone-900">
            Hotline: 09873345678
          </a>
        </div>
        <a
          href="tel:+41228199000"
          aria-label="Gọi hotline"
          className="flex h-10 w-10 items-center justify-center rounded-md bg-stone-900 text-white"
        >
          <PhoneIcon />
        </a>
      </div>
    </aside>
  );
}