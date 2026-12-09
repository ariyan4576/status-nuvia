import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { latestSnapshotSchema, type LatestSnapshot } from '@nuvia-status/shared';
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

/** The previous run's snapshot, or null if there is none (or it cannot be trusted). */
export async function readLatest(dataDir: string): Promise<LatestSnapshot | null> {
  let raw: string;
  try {
    raw = await readFile(path.join(dataDir, LATEST_FILE), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }

  try {
    const parsed = latestSnapshotSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    log.warn('latest.json has an unexpected shape, starting fresh');
  } catch {
    log.warn('latest.json is not valid JSON, starting fresh');
  }
  return null;
}

export async function writeLatest(dataDir: string, snapshot: LatestSnapshot): Promise<void> {
  // Never publish something the website could not read.
  latestSnapshotSchema.parse(snapshot);
  await writeJsonAtomic(dataDir, LATEST_FILE, snapshot);
}
