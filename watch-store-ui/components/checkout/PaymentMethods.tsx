import { BANK, COD_MAX, PAYMENTS, type PaymentId } from '@/lib/checkout';
import { formatVND } from '@/lib/format';
import { norm } from '@/lib/search';

type Props = { value: PaymentId; onChange: (v: PaymentId) => void; codOk: boolean; fullName: string; error?: string };

export default function PaymentMethods({ value, onChange, codOk, fullName, error }: Props) {
    const content = `HG ${norm(fullName).toUpperCase().trim() || 'HO TEN'}`;
    return (
        <div role="radiogroup" aria-label="Phương thức thanh toán" className="space-y-3">
            {PAYMENTS.map((p) => {
                const disabled = p.id === 'cod' && !codOk;
                const on = value === p.id;
                return (
                    <div key={p.id} className={`rounded-lg border transition ${disabled ? 'opacity-50' : ''} ${on ? 'border-[#9a7b3c] bg-[#9a7b3c]/5 ring-1 ring-[#9a7b3c]' : 'border-stone-200 bg-white'}`}>
                        <label className={`flex items-start gap-3 p-4 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                            <input type="radio" name="payment" value={p.id} checked={on} disabled={disabled} onChange={() => onChange(p.id)} className="mt-1 accent-[#9a7b3c]" />
                            <span>
                                <span className="block text-sm font-semibold text-[#0f1f3d]">{p.title}</span>
                                <span className="text-[11px] text-stone-500">
                                    {disabled ? `COD chỉ áp dụng cho đơn đến ${formatVND(COD_MAX)}. Vui lòng chọn hình thức khác.` : p.desc}
                                </span>
                            </span>
                        </label>

                        {p.id === 'bank' && on && (
                            <div className="grid gap-4 border-t border-stone-200 p-4 sm:grid-cols-[140px_1fr]">
                                <div className="flex aspect-square items-center justify-center rounded border border-dashed border-stone-300 bg-white p-2 text-center text-[10px] text-stone-400">
                                    Mã QR sẽ hiển thị khi cấu hình tài khoản nhận tiền
                                </div>
                                <dl className="space-y-1.5 text-xs">
                                    {[['Ngân hàng', BANK.bank], ['Chủ tài khoản', BANK.holder], ['Số tài khoản', BANK.number], ['Nội dung CK', content]].map(([k, v]) => (
                                        <div key={k} className="flex justify-between gap-4 border-b border-stone-100 pb-1.5">
                                            <dt className="text-stone-500">{k}</dt><dd className="font-semibold text-[#0f1f3d]">{v}</dd>
                                        </div>
                                    ))}
                                    <div className="pt-1 text-[10px] text-stone-400">Mã đơn chính xác sẽ hiển thị sau khi đặt hàng — vui lòng ghi đúng nội dung chuyển khoản.</div>
                                </dl>
                            </div>
                        )}
                        {(p.id === 'vnpay' || p.id === 'momo') && on && (
                            <p className="border-t border-stone-200 px-4 py-3 text-[11px] text-stone-500">Bạn sẽ được chuyển sang cổng thanh toán để hoàn tất giao dịch sau khi bấm “Hoàn tất đặt hàng”.</p>
                        )}
                    </div>
                );
            })}
            {error && <p role="alert" className="text-[11px] text-red-600">{error}</p>}
        </div>
    );
}