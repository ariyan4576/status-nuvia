import { DEFAULT_CHECK_TIMEOUT_MS, type SupabaseAuthHealthCheck } from '@nuvia-status/shared';
import { readSupabaseConfig } from '../lib/supabase-config';
import { elapsedMs } from '../lib/time';
import { failed, skipped } from './check.helpers';
import type { CheckExecution } from './check.types';

export async function runSupabaseAuthHealthCheck(check: SupabaseAuthHealthCheck): Promise<CheckExecution> {
  const config = readSupabaseConfig();
  if (!config) return skipped('Missing SUPABASE_URL or SUPABASE_ANON_KEY');

  const startedAt = performance.now();
  try {
    const response = await fetch(`${config.url}/auth/v1/health`, {
      headers: { apikey: config.anonKey },
      signal: AbortSignal.timeout(check.timeoutMs ?? DEFAULT_CHECK_TIMEOUT_MS),
    });
    await response.body?.cancel();

    return {
      state: response.ok ? 'passed' : 'failed',
      latencyMs: elapsedMs(startedAt),
      httpStatus: response.status,
      message: response.ok ? null : `Unexpected status ${response.status}`,
    };
  } catch (error) {
    return failed(error, startedAt);
  }
}
