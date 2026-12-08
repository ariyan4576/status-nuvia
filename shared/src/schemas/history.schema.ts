import { z } from 'zod';
import { DAY_PATTERN, MONTH_PATTERN } from '../history.types';
import { COMPONENT_STATUSES } from '../status.types';
import { schemaVersionSchema } from './common.schema';

export const dailyComponentSummarySchema = z.object({
  date: z.string().regex(DAY_PATTERN),
  checks: z.number().int().min(0),
  failures: z.number().int().min(0),
  slowChecks: z.number().int().min(0),
  uptimePercent: z.number().min(0).max(100),
  worstStatus: z.enum(COMPONENT_STATUSES),
});

export const monthlyHistorySchema = z.object({
  schemaVersion: schemaVersionSchema,
  month: z.string().regex(MONTH_PATTERN),
  /** key = service id */
  components: z.record(z.string(), z.array(dailyComponentSummarySchema)),
});

export type DailyComponentSummary = z.infer<typeof dailyComponentSummarySchema>;
export type MonthlyHistory = z.infer<typeof monthlyHistorySchema>;
