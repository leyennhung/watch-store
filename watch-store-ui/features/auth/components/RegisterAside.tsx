const perks = [
  'Biết sớm khi có mẫu đồng hồ mới.',
  'Nhận ưu đãi và voucher dành riêng cho thành viên.',
  'Xem lại lịch sử mua hàng và thông tin bảo hành.',
  'Được tư vấn chọn mẫu bất cứ lúc nào.',
];

export default function RegisterAside({ image, alt }: { image: string; alt: string }) {
  return (
    <aside className="flex flex-col bg-stone-100 p-8 md:p-10">
      <p className="text-sm font-semibold tracking-wide text-stone-900">HORLOGE</p>
      {/* <h2 className="mt-3 text-2xl font-semibold text-stone-900">Đăng kí tài khoản</h2> */}
      <p className="mt-5 text-sm text-stone-600">
        Đăng ký để nhận ưu đãi và theo dõi đơn hàng của bạn.
      </p>

      <img
        src={image}
        alt={alt}
        className="mt-8 aspect-square w-full rounded-lg object-cover"
      />

      <div className="mt-auto pt-6">
        <h3 className="text-sm font-semibold text-stone-900">Khi có tài khoản, bạn sẽ:</h3>
        <ul className="mt-3 space-y-2 text-sm text-stone-600">
          {perks.map((t) => (
            <li key={t} className="flex gap-2">
              <span aria-hidden="true" className="text-stone-900">✓</span>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}