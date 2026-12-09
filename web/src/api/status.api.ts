import { latestSnapshotSchema, type LatestSnapshot } from '@nuvia-status/shared';
import { DataError, fetchData } from './data-client';

export async function fetchLatest(): Promise<LatestSnapshot> {
  const data = await fetchData('latest.json', latestSnapshotSchema);
  if (!data) throw new DataError('No status data has been published yet');
  return data;
}
