export const COMPONENT_STATUSES = [
  'operational',
  'degraded',
  'partial_outage',
  'major_outage',
  'maintenance',
  'unknown',
] as const;

export type ComponentStatus = (typeof COMPONENT_STATUSES)[number];
