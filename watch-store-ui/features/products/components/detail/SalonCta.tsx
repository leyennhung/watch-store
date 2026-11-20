export default function SalonCta() {
  return (
    <section className="bg-[#0f1f3d] py-14 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6">
        <div>
          <h2 className="font-display text-3xl">Trải Nghiệm Tại Salon Độc Quyền</h2>
          <p className="mt-2 max-w-lg text-sm text-white/70">
            Chiêm ngưỡng tận mắt và thử đeo cùng chuyên viên tư vấn tại salon Genève.
          </p>
        </div>
        <div className="flex gap-3 text-xs font-medium">
          <button className="rounded bg-[#9a7b3c] px-5 py-3">Đặt lịch hẹn</button>
          <button className="rounded border border-white/30 px-5 py-3">Liên hệ concierge</button>
        </div>
      </div>
    </section>
  );
}