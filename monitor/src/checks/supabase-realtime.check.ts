import { createClient } from '@supabase/supabase-js';
import { DEFAULT_CHECK_TIMEOUT_MS, type SupabaseRealtimeCheck } from '@nuvia-status/shared';
import { readSupabaseConfig } from '../lib/supabase-config';
import { elapsedMs } from '../lib/time';
import { failed, skipped } from './check.helpers';
import type { CheckExecution } from './check.types';

/**
 * Opens a Realtime connection with the public key and joins a throw-away channel.
 * This proves the Realtime service accepts connections. It does not test private
 * channels or table-change subscriptions.
 */
export async function runSupabaseRealtimeCheck(check: SupabaseRealtimeCheck): Promise<CheckExecution> {
  const config = readSupabaseConfig();
  if (!config) return skipped('Missing SUPABASE_URL or SUPABASE_ANON_KEY');

  const timeoutMs = check.timeoutMs ?? DEFAULT_CHECK_TIMEOUT_MS;
  const client = createClient(config.url, config.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const channel = client.channel(`status-probe-${Date.now()}`);
  const startedAt = performance.now();

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Timed out')), timeoutMs);
      channel.subscribe((status, error) => {
        if (status === 'SUBSCRIBED') {
          clearTimeout(timer);
          resolve();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          clearTimeout(timer);
          reject(error ?? new Error(`Realtime ${status}`));
        }
      });
    });
    return { state: 'passed', latencyMs: elapsedMs(startedAt), httpStatus: null, message: null };
  } catch (error) {
    return failed(error, startedAt);
  } finally {
    await client.removeChannel(channel).catch(() => undefined);
    await client.realtime.disconnect();
  }
}
