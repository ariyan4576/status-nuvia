import { z } from 'zod';
import { INCIDENT_IMPACTS, INCIDENT_STAGES, MAINTENANCE_STATES } from '../incident.types';
import { isoDateTimeSchema, schemaVersionSchema } from './common.schema';

export const incidentUpdateSchema = z.object({
  stage: z.enum(INCIDENT_STAGES),
  message: z.string(),
  createdAt: isoDateTimeSchema,
});

export const incidentSchema = z.object({
  /** The GitHub issue number */
  id: z.number().int().positive(),
  title: z.string().min(1),
  stage: z.enum(INCIDENT_STAGES),
  impact: z.enum(INCIDENT_IMPACTS),
  componentIds: z.array(z.string()),
  startedAt: isoDateTimeSchema,
  resolvedAt: isoDateTimeSchema.nullable(),
  updates: z.array(incidentUpdateSchema),
  url: z.string().url(),
});

export const maintenanceSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string(),
  componentIds: z.array(z.string()),
  startsAt: isoDateTimeSchema,
  endsAt: isoDateTimeSchema,
  state: z.enum(MAINTENANCE_STATES),
  url: z.string().url(),
});

export const incidentsSnapshotSchema = z.object({
  schemaVersion: schemaVersionSchema,
  generatedAt: isoDateTimeSchema,
  incidents: z.array(incidentSchema),
  maintenances: z.array(maintenanceSchema),
});

export type IncidentUpdate = z.infer<typeof incidentUpdateSchema>;
export type Incident = z.infer<typeof incidentSchema>;
export type Maintenance = z.infer<typeof maintenanceSchema>;
export type IncidentsSnapshot = z.infer<typeof incidentsSnapshotSchema>;
