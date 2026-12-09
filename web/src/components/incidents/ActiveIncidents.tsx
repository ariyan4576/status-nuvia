import type { Incident } from '@nuvia-status/shared';
import { IncidentCard } from './IncidentCard';

export function ActiveIncidents({ incidents }: { incidents: readonly Incident[] }) {
  const active = incidents.filter((incident) => incident.stage !== 'resolved');

  return (
    <section>
      <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Current incidents
      </h2>
      {active.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No incidents right now.
        </p>
      ) : (
        <div className="space-y-3">
          {active.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} />
          ))}
        </div>
      )}
    </section>
  );
}
