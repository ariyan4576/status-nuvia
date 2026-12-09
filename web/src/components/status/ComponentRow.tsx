import { HISTORY_DAYS, type ComponentStatus, type DailyComponentSummary } from '@nuvia-status/shared';
import { uptimeOver } from '@/lib/uptime';
import { StatusBadge } from './StatusBadge';
import { UptimeBar90 } from './UptimeBar90';

interface Props {
  name: string;
  description: string;
  status: ComponentStatus;
  history: Map<string, DailyComponentSummary> | undefined;
}

export function ComponentRow({ name, description, status, history }: Props) {
  const uptime = uptimeOver(history);
  return (
    <li className="px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">{name}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className="mt-3">
        <UptimeBar90 history={history} name={name} />
        <div className="mt-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{HISTORY_DAYS} days ago</span>
          <span>{uptime === null ? 'No data yet' : `${uptime}% uptime`}</span>
          <span>Today</span>
        </div>
      </div>
    </li>
  );
}
