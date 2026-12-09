import { HISTORY_DAYS, type DailyComponentSummary } from '@nuvia-status/shared';
import { cn } from '@/lib/cn';
import { dayLabel } from '@/lib/format-time';
import { STATUS_META } from '@/lib/status-meta';
import { lastDays } from '@/lib/uptime';

interface Props {
  history: Map<string, DailyComponentSummary> | undefined;
  name: string;
}

export function UptimeBar90({ history, name }: Props) {
  const days = lastDays(new Date());
  return (
    <div className="flex h-8 gap-px" role="img" aria-label={`${name}: uptime over the last ${HISTORY_DAYS} days`}>
      {days.map((date) => {
        const day = history?.get(date);
        const color = day ? STATUS_META[day.worstStatus].bar : 'bg-slate-200 dark:bg-slate-800';
        const tip = day ? `${dayLabel(date)}: ${day.uptimePercent}% uptime` : `${dayLabel(date)}: no data`;
        return <div key={date} title={tip} className={cn('min-w-0 flex-1 rounded-[2px]', color)} />;
      })}
    </div>
  );
}
