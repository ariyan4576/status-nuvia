import { z } from 'zod';
import { COMPONENT_STATUSES } from '../status.types';
import { isoDateTimeSchema, schemaVersionSchema } from './common.schema';

export const componentStateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(COMPONENT_STATUSES),
  /** When the status last changed */
  since: isoDateTimeSchema,
  consecutiveFailures: z.number().int().min(0),
  lastCheckedAt: isoDateTimeSchema,
  latencyMs: z.number().min(0).nullable(),
  message: z.string().nullable(),
});

export const latestSnapshotSchema = z.object({
  schemaVersion: schemaVersionSchema,
  generatedAt: isoDateTimeSchema,
  components: z.array(componentStateSchema),
});

export type ComponentState = z.infer<typeof componentStateSchema>;
export type LatestSnapshot = z.infer<typeof latestSnapshotSchema>;
