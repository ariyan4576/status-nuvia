import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  incidentsSnapshotSchema,
  latestSnapshotSchema,
  monthlyHistorySchema,
  type IncidentsSnapshot,
  type LatestSnapshot,
  type MonthlyHistory,
} from '@nuvia-status/shared';
import type { ZodType } from 'zod';
import { log } from '../lib/logger';

const LATEST_FILE = 'latest.json';

/** Writes a JSON file in one piece, so a half-written file is never published. */
export async function writeJsonAtomic(dataDir: string, fileName: string, data: unknown): Promise<void> {
  const target = path.join(dataDir, fileName);
  const temporary = `${target}.tmp`;
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await rename(temporary, target);
}

/** Reads and checks a data file. Missing or unusable files give null, so a fresh start is always possible. */
async function readValidated<T>(dataDir: string, fileName: string, schema: ZodType<T>): Promise<T | null> {
  let raw: string;
  try {
    raw = await readFile(path.join(dataDir, fileName), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }

  try {
    const parsed = schema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    log.warn(`${fileName} has an unexpected shape, starting fresh`);
  } catch {
    log.warn(`${fileName} is not valid JSON, starting fresh`);
  }
  return null;
}

export function readLatest(dataDir: string): Promise<LatestSnapshot | null> {
  return readValidated(dataDir, LATEST_FILE, latestSnapshotSchema);
}

export async function writeLatest(dataDir: string, snapshot: LatestSnapshot): Promise<void> {
  // Never publish something the website could not read.
  latestSnapshotSchema.parse(snapshot);
  await writeJsonAtomic(dataDir, LATEST_FILE, snapshot);
}

/** "2026-12" -> history/2026-12.json */
export function readMonthlyHistory(dataDir: string, month: string): Promise<MonthlyHistory | null> {
  return readValidated(dataDir, `history/${month}.json`, monthlyHistorySchema);
}

export async function writeMonthlyHistory(dataDir: string, history: MonthlyHistory): Promise<void> {
  monthlyHistorySchema.parse(history);
  await writeJsonAtomic(dataDir, `history/${history.month}.json`, history);
}

export async function writeIncidents(dataDir: string, snapshot: IncidentsSnapshot): Promise<void> {
  incidentsSnapshotSchema.parse(snapshot);
  await writeJsonAtomic(dataDir, 'incidents.json', snapshot);
}

export async function writeTextFile(dataDir: string, fileName: string, content: string): Promise<void> {
  await writeFile(path.join(dataDir, fileName), content, 'utf8');
}
