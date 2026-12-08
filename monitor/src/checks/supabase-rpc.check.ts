import { DEFAULT_CHECK_TIMEOUT_MS, type SupabaseRpcCheck } from '@nuvia-status/shared';
import { readSupabaseConfig } from '../lib/supabase-config';
import { elapsedMs } from '../lib/time';
import { failed, skipped } from './check.helpers';
import type { CheckExecution } from './check.types';

function isHealthyBody(body: unknown): boolean {
  return typeof body === 'object' && body !== null && (body as { ok?: unknown }).ok === true;
}

export async function runSupabaseRpcCheck(check: SupabaseRpcCheck): Promise<CheckExecution> {
  const config = readSupabaseConfig();
  if (!config) return skipped('Missing SUPABASE_URL or SUPABASE_ANON_KEY');

  const startedAt = performance.now();
  try {
    const response = await fetch(`${config.url}/rest/v1/rpc/${check.rpc}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        apikey: config.anonKey,
        authorization: `Bearer ${config.anonKey}`,
      },
      body: JSON.stringify(check.args ?? {}),
      signal: AbortSignal.timeout(check.timeoutMs ?? DEFAULT_CHECK_TIMEOUT_MS),
    });
    const body: unknown = await response.json().catch(() => null);
    const healthy = response.ok && isHealthyBody(body);

    return {
      state: healthy ? 'passed' : 'failed',
      latencyMs: elapsedMs(startedAt),
      httpStatus: response.status,
      message: healthy ? null : `Unexpected response (status ${response.status})`,
    };
  } catch (error) {
    return failed(error, startedAt);
  }
}
