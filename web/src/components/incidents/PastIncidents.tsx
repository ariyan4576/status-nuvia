import type { Incident } from '@nuvia-status/shared';
import { dayLabel } from '@/lib/format-time';
import { IncidentCard } from './IncidentCard';

export function PastIncidents({ incidents }: { incidents: readonly Incident[] }) {
  const past = incidents.filter((incident) => incident.stage === 'resolved').slice(0, 10);
  if (past.length === 0) return null;

  return (
    <section>
      <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Past incidents
      </h2>
      <div className="space-y-2">
        {past.map((incident) => (
          <details
            key={incident.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <summary className="cursor-pointer text-sm font-medium">
              {incident.title}{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">
                · {dayLabel(incident.startedAt.slice(0, 10))}
              </span>
            </summary>
            <div className="mt-3">
              <IncidentCard incident={incident} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
