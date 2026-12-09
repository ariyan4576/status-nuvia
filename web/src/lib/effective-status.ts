import { worstStatus, type ComponentStatus, type IncidentsSnapshot } from '@nuvia-status/shared';

export function effectiveStatus(
  serviceId: string,
  measured: ComponentStatus,
  incidents: IncidentsSnapshot | undefined,
): ComponentStatus {
  if (!incidents) return measured;

  const impacts: ComponentStatus[] = incidents.incidents
    .filter((incident) => incident.stage !== 'resolved' && incident.componentIds.includes(serviceId))
    .map((incident) => incident.impact);
  const maintenance: ComponentStatus[] = incidents.maintenances
    .filter((item) => item.state === 'in_progress' && item.componentIds.includes(serviceId))
    .map((): ComponentStatus => 'maintenance');

  return worstStatus([measured, ...impacts, ...maintenance]);
}
