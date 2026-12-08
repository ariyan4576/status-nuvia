import { elapsedMs } from '../lib/time';
import type { CheckExecution } from './check.types';

export function describeError(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') return 'Timed out';
    return error.message.slice(0, 200);
  }
  return String(error).slice(0, 200);
}

export function skipped(message: string): CheckExecution {
  return { state: 'skipped', latencyMs: null, httpStatus: null, message };
}

export function failed(error: unknown, startedAt: number): CheckExecution {
  return { state: 'failed', latencyMs: elapsedMs(startedAt), httpStatus: null, message: describeError(error) };
}
