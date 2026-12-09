import { HISTORY_DAYS, type DailyComponentSummary } from '@nuvia-status/shared';

/** The last `count` UTC dates, oldest first, ending today. */
export function lastDays(now: Date, count: number = HISTORY_DAYS): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    days.push(day.toISOString().slice(0, 10));
  }
  return days;
}

/** Uptime percentage over the last 90 days, or null if there is no data yet. */
export function uptimeOver(
  history: Map<string, DailyComponentSummary> | undefined,
  now: Date = new Date(),
): number | null {
  if (!history) return null;

  let checks = 0;
  let failures = 0;
  for (const date of lastDays(now)) {
    const day = history.get(date);
    if (!day) continue;
    checks += day.checks;
    failures += day.failures;
  }
  return checks === 0 ? null : Math.round(((checks - failures) / checks) * 10_000) / 100;
}
