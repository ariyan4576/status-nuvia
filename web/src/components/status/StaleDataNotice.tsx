import { timeAgo } from '@/lib/format-time';

export function StaleDataNotice({ generatedAt }: { generatedAt: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
    >
      Monitoring data is delayed. The last update was {timeAgo(generatedAt)}, so the statuses below may be
      out of date.
    </div>
  );
}
