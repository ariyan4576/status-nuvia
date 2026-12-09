import { CHECK_RETRY_DELAY_MS, DEFAULT_SLOW_MS, type CheckDefinition } from '@nuvia-status/shared';
import { nowIso } from '../lib/time';
import { runHttpCheck } from './http.check';
import { runSupabaseAuthHealthCheck } from './supabase-auth-health.check';
import { runSupabaseRealtimeCheck } from './supabase-realtime.check';
import { runSupabaseRpcCheck } from './supabase-rpc.check';
import type { CheckExecution, CheckOutcome, CheckResult } from './check.types';

function execute(check: CheckDefinition): Promise<CheckExecution> {
  switch (check.kind) {
    case 'http':
      return runHttpCheck(check);
    case 'supabase-rpc':
      return runSupabaseRpcCheck(check);
    case 'supabase-auth-health':
      return runSupabaseAuthHealthCheck(check);
    case 'supabase-realtime':
      return runSupabaseRealtimeCheck(check);
  }
}

function judge(execution: CheckExecution, slowMs: number): CheckOutcome {
  if (execution.state === 'skipped') return 'skipped';
  if (execution.state === 'failed') return 'fail';
  return execution.latencyMs !== null && execution.latencyMs > slowMs ? 'slow' : 'ok';
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Runs one check and always returns a result, never throws.
 * A failed check is tried once more after a short pause, so a single hiccup is not reported.
 */
export async function runCheck(serviceId: string, check: CheckDefinition): Promise<CheckResult> {
  let execution = await execute(check);
  if (execution.state === 'failed') {
    await sleep(CHECK_RETRY_DELAY_MS);
    execution = await execute(check);
  }

  return {
    serviceId,
    checkId: check.id,
    outcome: judge(execution, check.slowMs ?? DEFAULT_SLOW_MS),
    latencyMs: execution.latencyMs,
    httpStatus: execution.httpStatus,
    message: execution.message,
    checkedAt: nowIso(),
  };
}
