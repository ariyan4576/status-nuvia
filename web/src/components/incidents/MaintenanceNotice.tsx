import type { Maintenance } from '@nuvia-status/shared';
import { dateTime } from '@/lib/format-time';

export function MaintenanceNotice({ maintenances }: { maintenances: readonly Maintenance[] }) {
  const upcoming = maintenances.filter((item) => item.state !== 'completed');
  if (upcoming.length === 0) return null;

  return (
    <section>
      <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Scheduled maintenance
      </h2>
      <ul className="space-y-3">
        {upcoming.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
          >
            <p className="font-medium">{item.title}</p>
            <p className="text-sm">
              {dateTime(item.startsAt)} – {dateTime(item.endsAt)}
              {item.state === 'in_progress' ? ' (in progress)' : ''}
            </p>
            {item.description && <p className="mt-1 whitespace-pre-wrap text-sm">{item.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
