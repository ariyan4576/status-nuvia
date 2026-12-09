import { monthlyHistorySchema, type DailyComponentSummary } from '@nuvia-status/shared';
import { fetchData } from './data-client';

export type HistoryByService = Record<string, Map<string, DailyComponentSummary>>;

/** "2026-12" for this month and the 3 before it (90 days can touch 4 calendar months). */
export function recentMonthKeys(now: Date, count = 4): string[] {
  const keys: string[] = [];
  for (let i = 0; i < count; i++) {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    keys.push(month.toISOString().slice(0, 7));
  }
  return keys;
}

export async function fetchHistory(now: Date = new Date()): Promise<HistoryByService> {
  const months = await Promise.all(
    recentMonthKeys(now).map((month) =>
      fetchData(`history/${month}.json`, monthlyHistorySchema).catch(() => null),
    ),
  );

  const result: HistoryByService = {};
  for (const month of months) {
    if (!month) continue;
    for (const [serviceId, days] of Object.entries(month.components)) {
      const map = result[serviceId] ?? new Map<string, DailyComponentSummary>();
      for (const day of days) map.set(day.date, day);
      result[serviceId] = map;
    }
  }
  return result;
}
