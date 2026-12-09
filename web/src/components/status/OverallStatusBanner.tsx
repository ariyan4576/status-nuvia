import type { ComponentStatus } from '@nuvia-status/shared';
import { timeAgo } from '@/lib/format-time';
import { cn } from '@/lib/cn';
import { BANNER_TEXT, STATUS_META } from '@/lib/status-meta';

interface Props {
  status: ComponentStatus;
  checkedAt: string;
}

export function OverallStatusBanner({ status, checkedAt }: Props) {
  return (
    <section className={cn('rounded-2xl border p-5', STATUS_META[status].banner)} aria-live="polite">
      <h1 className="text-xl font-semibold">{BANNER_TEXT[status]}</h1>
      <p className="mt-1 text-sm opacity-80">Last checked {timeAgo(checkedAt)}</p>
    </section>
  );
}
