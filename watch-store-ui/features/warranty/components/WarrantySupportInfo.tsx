import { Store, ShieldCheck } from 'lucide-react';

export default function WarrantySupportInfo() {
  return (
    <section className="rounded-xl border border-stone-200 bg-[#faf8f3] p-5 sm:p-7">
      <div className="flex items-start gap-4">
        <Store className="mt-1 shrink-0 text-[#9a7b3c]" size={26}/>

        <div>
          <h2 className="font-semibold text-[#101d32]">
            Bảo hành trực tiếp tại cửa hàng
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Quý khách vui lòng mang đồng hồ và thông tin mua hàng đến cửa hàng
            WINNIEE để được kiểm tra và hỗ trợ bảo hành.
          </p>

          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-stone-600">
            <ShieldCheck size={16} className="shrink-0"/>
            Kết quả tra cứu chỉ xác nhận thông tin thời hạn, không thay thế
            việc kiểm tra điều kiện bảo hành thực tế.
          </p>
        </div>
      </div>
    </section>
  );
}