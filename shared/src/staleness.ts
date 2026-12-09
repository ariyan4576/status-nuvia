import { STALE_AFTER_MINUTES } from './constants';

/** True when the data is older than the allowed age, or its time cannot be read. */
export function isSnapshotStale(
  generatedAt: string,
  now: Date,
  staleAfterMinutes: number = STALE_AFTER_MINUTES,
): boolean {
  const generated = Date.parse(generatedAt);
  if (Number.isNaN(generated)) return true;
  return now.getTime() - generated > staleAfterMinutes * 60_000;
}
