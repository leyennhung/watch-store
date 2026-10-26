const STEPS = ['Giỏ hàng', 'Thông tin & thanh toán', 'Hoàn tất'];

export default function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
    return (
        <ol aria-label="Các bước đặt hàng" className="flex flex-wrap items-center gap-2 text-[11px]">
            {STEPS.map((s, i) => {
                const n = i + 1;
                const state = n < current ? 'done' : n === current ? 'cur' : 'todo';
                return (
                    <li key={s} aria-current={state === 'cur' ? 'step' : undefined}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 ${state === 'cur' ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : state === 'done' ? 'border-[#9a7b3c]/50 text-[#9a7b3c]' : 'border-stone-200 text-stone-400'}`}>
                        <span className="font-semibold">{state === 'done' ? '✓' : n}.</span> {s}
                    </li>
                );
            })}
        </ol>
    );
}