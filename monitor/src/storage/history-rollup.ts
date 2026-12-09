import {
  worstStatus,
  type ComponentStatus,
  type DailyComponentSummary,
  type MonthlyHistory,
} from '@nuvia-status/shared';

/** One service's status after one run. */
export interface RunSample {
  serviceId: string;
  status: ComponentStatus;
}

/** "2026-12-09" (UTC) */
export const dayKey = (date: Date): string => date.toISOString().slice(0, 10);

/** "2026-12" (UTC) */
export const monthKey = (date: Date): string => date.toISOString().slice(0, 7);

export function emptyMonth(month: string): MonthlyHistory {
  return { schemaVersion: 1, month, components: {} };
}

function emptyDay(date: string): DailyComponentSummary {
  return { date, checks: 0, failures: 0, slowChecks: 0, uptimePercent: 100, worstStatus: 'operational' };
}

const OUTAGE_STATUSES: readonly ComponentStatus[] = ['partial_outage', 'major_outage'];

/**
 * Adds one run to a day's totals.
 * "failures" are runs that ended in a confirmed outage, "slowChecks" are runs that ended degraded.
 * Degraded still counts as up when working out the uptime percentage.
 */
function addSample(day: DailyComponentSummary, status: ComponentStatus): DailyComponentSummary {
  const checks = day.checks + 1;
  const failures = day.failures + (OUTAGE_STATUSES.includes(status) ? 1 : 0);
  const slowChecks = day.slowChecks + (status === 'degraded' ? 1 : 0);

  return {
    date: day.date,
    checks,
    failures,
    slowChecks,
    uptimePercent: Math.round(((checks - failures) / checks) * 10_000) / 100,
    worstStatus: worstStatus([day.worstStatus, status]),
  };
}

/** Returns a new history with this run's samples added to the given day. */
export function applySamples(
  history: MonthlyHistory,
  date: string,
  samples: readonly RunSample[],
): MonthlyHistory {
  const components: MonthlyHistory['components'] = { ...history.components };

  for (const sample of samples) {
    // A service we know nothing about says nothing about uptime.
    if (sample.status === 'unknown') continue;

    const days = [...(components[sample.serviceId] ?? [])];
    const index = days.findIndex((day) => day.date === date);
    const existing = index >= 0 ? days[index] : undefined;
    const updated = addSample(existing ?? emptyDay(date), sample.status);

    if (index >= 0) {
      days[index] = updated;
    } else {
      days.push(updated);
      days.sort((a, b) => a.date.localeCompare(b.date));
    }
    components[sample.serviceId] = days;
  }

  return { ...history, components };
}
