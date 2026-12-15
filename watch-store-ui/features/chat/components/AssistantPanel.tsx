'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Sparkles } from 'lucide-react';
import { env } from '@/lib/http/env';

type Product = {
  slug: string;
  name: string;
  price: number;
  available: boolean;
  warranty?: string;
};
type Turn = { question: string; answer?: string; products?: Product[] };
const suggestions = ['Đồng hồ nam dưới 5 triệu', 'Casio nữ còn hàng', 'Casio bảo hành bao lâu?'];
const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export default function AssistantPanel({ active }: { active: boolean }) {
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const pending = turns.length > 0 && !turns.at(-1)?.answer;

  useEffect(() => {
    if (active && list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [active, turns]);

  async function send(value: string) {
    const question = value.trim();
    if (!question || pending) return;
    setDraft('');
    setTurns(previous => [...previous.slice(-29), { question }]);
    let reply: Turn;
    try {
      const response = await fetch(env.apiBaseUrl + '/chatbot/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question }),
        signal: AbortSignal.timeout(40000),
      });
      if (!response.ok) throw new Error();
      const { data } = await response.json();
      if (!data?.answer) throw new Error();
      reply = { question, answer: data.answer, products: data.products };
    } catch {
      reply = { question, answer: 'Không kết nối được với trợ lý. Bạn thử lại hoặc chọn Nhắn nhân viên nhé.' };
    }
    setTurns(previous => [...previous.slice(0, -1), reply]);
  }

  return (
    <div className={active ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}>
      <div ref={list} role="log" className="flex-1 space-y-4 overflow-y-auto p-4 text-sm text-stone-800">
        <div className="space-y-3">
          <Sparkles size={22} className="text-[#9a7b3c]" />
          <p>Bạn đang tìm đồng hồ nào? Hãy cho mình biết thương hiệu, phong cách hoặc ngân sách nhé.</p>
          <p className="text-xs text-stone-500">Mỗi câu hỏi được gửi riêng tới Gemini. Đừng nhập thông tin cá nhân. Nhân viên không xem được đoạn chat này.</p>
          {!turns.length && suggestions.map(text => (
            <button type="button" key={text} onClick={() => void send(text)}
              className="block rounded-full border border-[#cfb986] bg-white px-3 py-2 text-xs text-[#745722] hover:bg-amber-50">
              {text}
            </button>
          ))}
        </div>
        {turns.map((turn, index) => (
          <div key={index} className="space-y-2 break-words">
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-[#0f1f3d] px-4 py-2 text-white">{turn.question}</p>
            <p className="whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-white p-3 shadow-sm">
              {turn.answer ?? 'Đang tra cứu sản phẩm…'}
            </p>
            {turn.products?.map(product => (
              <Link key={product.slug} href={'/products/' + encodeURIComponent(product.slug)}
                className="block rounded-xl border border-stone-200 bg-white p-3 hover:border-[#9a7b3c]">
                <strong className="text-[#0f1f3d]">{product.name} ↗</strong>
                <div className="mt-1 text-xs">Từ {currency.format(product.price)} · {product.available ? 'Còn hàng' : 'Hết hàng'}</div>
                {product.warranty && <div className="text-xs text-stone-500">Bảo hành {product.warranty}</div>}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <form onSubmit={event => { event.preventDefault(); void send(draft); }}
        className="flex shrink-0 items-center gap-2 border-t border-stone-200 bg-white p-3">
        <input className="min-w-0 flex-1 rounded-full bg-stone-100 px-4 py-2 text-sm text-stone-900"
          aria-label="Câu hỏi cho trợ lý AI" placeholder="Hỏi về đồng hồ…" maxLength={600}
          value={draft} onChange={event => setDraft(event.target.value)} />
        <button type="submit" aria-label="Gửi câu hỏi" disabled={pending || !draft.trim()}
          className="rounded-full bg-[#0f1f3d] p-2 text-white disabled:opacity-40"><ArrowUp size={18} /></button>
      </form>
    </div>
  );
}
