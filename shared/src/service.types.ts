import type { ComponentStatus } from './status.types';

export const SERVICE_GROUPS = ['core', 'content', 'social', 'support'] as const;
export type ServiceGroup = (typeof SERVICE_GROUPS)[number];

interface BaseCheck {
  /** Unique within its service, kebab-case */
  id: string;
  timeoutMs?: number;
  /** A success slower than this counts as degraded. Defaults to DEFAULT_SLOW_MS. */
  slowMs?: number;
}

export interface HttpCheck extends BaseCheck {
  kind: 'http';
  url?: string;
  urlEnv?: string;
  method?: 'GET' | 'HEAD';
  expectedStatus?: readonly number[];
}

export interface SupabaseRpcCheck extends BaseCheck {
  kind: 'supabase-rpc';
  rpc: string;
  args?: Readonly<Record<string, string>>;
}

export interface SupabaseAuthHealthCheck extends BaseCheck {
  kind: 'supabase-auth-health';
}

export interface SupabaseRealtimeCheck extends BaseCheck {
  kind: 'supabase-realtime';
}

export type CheckDefinition =
  | HttpCheck
  | SupabaseRpcCheck
  | SupabaseAuthHealthCheck
  | SupabaseRealtimeCheck;

export interface ServiceDefinition {
  id: string;
  name: string;
  description: string;
  group: ServiceGroup;
  checks: readonly CheckDefinition[];
  intervalMinutes: number;
  maxSeverity?: ComponentStatus;
}
