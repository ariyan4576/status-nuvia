import type { ComponentStatus } from './status.types';

export const SERVICE_GROUPS = ['core', 'support', 'third_party'] as const;
export type ServiceGroup = (typeof SERVICE_GROUPS)[number];

interface BaseCheck {
  /** Unique, kebab-case */
  id: string;
  timeoutMs?: number;
  /** A success slower than this counts as degraded. Leave out to never degrade on speed. */
  slowMs?: number;
}

/** Fetch a web address. Give either a literal `url` or the name of an environment variable. */
export interface HttpCheck extends BaseCheck {
  kind: 'http';
  url?: string;
  urlEnv?: string;
  method?: 'GET' | 'HEAD';
  /** Defaults to any 2xx */
  expectedStatus?: readonly number[];
}

/** Call a database function in the main Nuvia Supabase project (read-only health function). */
export interface SupabaseRpcCheck extends BaseCheck {
  kind: 'supabase-rpc';
  rpc: string;
}

/** Supabase Auth service health. */
export interface SupabaseAuthHealthCheck extends BaseCheck {
  kind: 'supabase-auth-health';
}

/** Open a Supabase Realtime connection and join a channel. */
export interface SupabaseRealtimeCheck extends BaseCheck {
  kind: 'supabase-realtime';
}

export type CheckDefinition =
  | HttpCheck
  | SupabaseRpcCheck
  | SupabaseAuthHealthCheck
  | SupabaseRealtimeCheck;

export interface ServiceDefinition {
  /** Unique, kebab-case. Also the key used in the data files. */
  id: string;
  /** Plain language, shown on the page */
  name: string;
  description: string;
  group: ServiceGroup;
  checks: readonly CheckDefinition[];
  /** How often this service is really checked (the workflow itself runs every 5 minutes). */
  intervalMinutes: number;
  /** Worst status this service can ever show. Used for outside services we cannot fix. */
  maxSeverity?: ComponentStatus;
}
