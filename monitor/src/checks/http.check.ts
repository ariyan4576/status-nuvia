import { DEFAULT_CHECK_TIMEOUT_MS, type HttpCheck } from '@nuvia-status/shared';
import { readEnv } from '../lib/env';
import { elapsedMs } from '../lib/time';
import { failed, skipped } from './check.helpers';
import type { CheckExecution } from './check.types';

const USER_AGENT = `NuviaStatusMonitor/1.0 (+https://github.com/${process.env.GITHUB_REPOSITORY ?? 'nuvia-status'})`;

export async function runHttpCheck(check: HttpCheck): Promise<CheckExecution> {
  const url = check.url ?? (check.urlEnv ? readEnv(check.urlEnv) : undefined);
  if (!url) return skipped(`Missing ${check.urlEnv ?? 'url'}`);

  const startedAt = performance.now();
  try {
    const response = await fetch(url, {
      method: check.method ?? 'GET',
      redirect: 'follow',
      headers: { 'user-agent': USER_AGENT },
      signal: AbortSignal.timeout(check.timeoutMs ?? DEFAULT_CHECK_TIMEOUT_MS),
    });
    await response.body?.cancel();

    const accepted = check.expectedStatus ? check.expectedStatus.includes(response.status) : response.ok;
    return {
      state: accepted ? 'passed' : 'failed',
      latencyMs: elapsedMs(startedAt),
      httpStatus: response.status,
      message: accepted ? null : `Unexpected status ${response.status}`,
    };
  } catch (error) {
    return failed(error, startedAt);
  }
}
