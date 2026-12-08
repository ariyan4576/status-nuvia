import type { ComponentStatus } from './status.types';

const SEVERITY: Record<ComponentStatus, number> = {
  unknown: -1,
  operational: 0,
  maintenance: 1,
  degraded: 2,
  partial_outage: 3,
  major_outage: 4,
};

export function severityOf(status: ComponentStatus): number {
  return SEVERITY[status];
}

/** The most serious status in the list. "unknown" only wins if everything is unknown. */
export function worstStatus(statuses: readonly ComponentStatus[]): ComponentStatus {
  const known = statuses.filter((status) => status !== 'unknown');
  if (known.length === 0) return 'unknown';

  let worst: ComponentStatus = 'operational';
  for (const status of known) {
    if (SEVERITY[status] > SEVERITY[worst]) worst = status;
  }
  return worst;
}
