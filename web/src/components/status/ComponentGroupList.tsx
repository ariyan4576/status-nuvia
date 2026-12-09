import { SERVICE_GROUPS, type IncidentsSnapshot, type LatestSnapshot } from '@nuvia-status/shared';
import { GROUP_LABELS, SERVICES } from '@config/services.config';
import type { HistoryByService } from '@/api/history.api';
import { effectiveStatus } from '@/lib/effective-status';
import { ComponentRow } from './ComponentRow';

interface Props {
  snapshot: LatestSnapshot;
  incidents: IncidentsSnapshot | undefined;
  history: HistoryByService | undefined;
}

export function ComponentGroupList({ snapshot, incidents, history }: Props) {
  const stateById = new Map(snapshot.components.map((state) => [state.id, state] as const));

  return (
    <div className="space-y-6">
      {SERVICE_GROUPS.map((group) => {
        const services = SERVICES.filter((service) => service.group === group);
        if (services.length === 0) return null;

        return (
          <section key={group}>
            <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {GROUP_LABELS[group]}
            </h2>
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {services.map((service) => (
                <ComponentRow
                  key={service.id}
                  name={service.name}
                  description={service.description}
                  status={effectiveStatus(service.id, stateById.get(service.id)?.status ?? 'unknown', incidents)}
                  history={history?.[service.id]}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
