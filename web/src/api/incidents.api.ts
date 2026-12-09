import { incidentsSnapshotSchema, type IncidentsSnapshot } from '@nuvia-status/shared';
import { fetchData } from './data-client';

const NONE: IncidentsSnapshot = {
  schemaVersion: 1,
  generatedAt: new Date(0).toISOString(),
  incidents: [],
  maintenances: [],
};

/** No incidents file yet simply means nothing has been announced. */
export async function fetchIncidents(): Promise<IncidentsSnapshot> {
  return (await fetchData('incidents.json', incidentsSnapshotSchema)) ?? NONE;
}
