import type { ComponentStatus } from '@nuvia-status/shared';
import { cn } from '@/lib/cn';
import { STATUS_META } from '@/lib/status-meta';

export function StatusBadge({ status }: { status: ComponentStatus }) {
  const meta = STATUS_META[status];
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 text-sm font-medium', meta.text)}>
      <span className={cn('h-2.5 w-2.5 rounded-full', meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
