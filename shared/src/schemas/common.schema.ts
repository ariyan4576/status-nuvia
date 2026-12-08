import { z } from 'zod';

/** "2026-12-08T10:15:00.000Z" (always UTC, as produced by Date#toISOString) */
export const isoDateTimeSchema = z.string().datetime();

/** Bump this number if a data file ever changes shape. */
export const schemaVersionSchema = z.literal(1);
