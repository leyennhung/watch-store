import { STATUS_LABEL } from '@/features/chat/utils/chat-format';
import type { ConversationStatus } from '@/features/chat/types/chat.type';

const STYLE: Record<ConversationStatus, string> = {
  WAITING: 'border-amber-200 bg-amber-50 text-amber-700',
  IN_PROGRESS: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  RESOLVED: 'border-sky-200 bg-sky-50 text-sky-700',
  CLOSED: 'border-stone-200 bg-stone-100 text-stone-500',
};

export default function ConversationStatusBadge({ status }: { status: ConversationStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
