import type { ZodType } from 'zod';
import { DATA_BASE_URL } from '@/config/site.config';

export class DataError extends Error {}

/** Loads one data file. Returns null when the file does not exist yet. */
export async function fetchData<T>(fileName: string, schema: ZodType<T>): Promise<T | null> {
  // A per-minute value keeps cached copies from getting older than about a minute.
  const url = `${DATA_BASE_URL}/${fileName}?t=${Math.floor(Date.now() / 60_000)}`;
  const response = await fetch(url, { cache: 'no-store' });

  if (response.status === 404) return null;
  if (!response.ok) throw new DataError(`Could not load ${fileName} (${response.status})`);

  const parsed = schema.safeParse(await response.json());
  if (!parsed.success) throw new DataError(`${fileName} has an unexpected format`);
  return parsed.data;
}
