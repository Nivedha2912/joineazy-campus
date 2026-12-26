import { CalendarDays } from "lucide-react";
import { getDeadlineInfo } from "../utils/deadline";

const toneClasses = {
  urgent: "border-rose-400/20 bg-rose-400/10 text-rose-300",
  approaching: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  neutral: "border-white/10 bg-white/[0.04] text-slate-300",
  completed: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
};

function DeadlineBadge({ dueDate, completed = false }) {
  const { label, tone } = getDeadlineInfo(dueDate, { completed });

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${toneClasses[tone]}`}
    >
      <CalendarDays size={14} />
      {label}
    </span>
  );
}

export default DeadlineBadge;
