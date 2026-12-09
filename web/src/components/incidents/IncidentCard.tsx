import type { Incident } from '@nuvia-status/shared';
import { cn } from '@/lib/cn';
import { dateTime } from '@/lib/format-time';
import { STAGE_LABELS, STATUS_META } from '@/lib/status-meta';

export function IncidentCard({ incident }: { incident: Incident }) {
  const impact = STATUS_META[incident.impact];
  const updates = [...incident.updates].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold">
          <a href={incident.url} className="hover:underline" rel="noopener noreferrer">
            {incident.title}
          </a>
        </h3>
        <span className={cn('shrink-0 text-xs font-medium', impact.text)}>{impact.label}</span>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Started {dateTime(incident.startedAt)}</p>
      <ol className="mt-3 space-y-3 border-l border-slate-200 pl-4 dark:border-slate-800">
        {updates.map((update) => (
          <li key={`${update.createdAt}-${update.stage}`}>
            <p className="text-sm font-medium">
              {STAGE_LABELS[update.stage]}{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">· {dateTime(update.createdAt)}</span>
            </p>
            {update.message && <p className="whitespace-pre-wrap text-sm">{update.message}</p>}
          </li>
        ))}
      </ol>
    </article>
  );
}
