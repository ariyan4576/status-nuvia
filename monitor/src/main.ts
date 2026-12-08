import { appendFileSync } from 'node:fs';
import { SERVICES } from '../../config/services.config';
import { runCheck } from './checks/check-runner';
import type { CheckResult } from './checks/check.types';
import { log } from './lib/logger';

const LABELS: Record<CheckResult['outcome'], string> = {
  ok: 'OK  ',
  slow: 'SLOW',
  fail: 'FAIL',
  skipped: 'SKIP',
};

async function runAllChecks(): Promise<CheckResult[]> {
  // Services run side by side; the checks inside one service run one after another.
  const perService = await Promise.all(
    SERVICES.map(async (service) => {
      const results: CheckResult[] = [];
      for (const check of service.checks) {
        results.push(await runCheck(service.id, check));
      }
      return results;
    }),
  );
  return perService.flat();
}

function printResults(results: CheckResult[]): void {
  for (const result of results) {
    const speed = result.latencyMs === null ? '' : ` ${result.latencyMs}ms`;
    const detail = result.message ? ` - ${result.message}` : '';
    log.info(`[${LABELS[result.outcome]}] ${result.serviceId} / ${result.checkId}${speed}${detail}`);
  }
}

/** Writes a readable table to the GitHub Actions run page (easy to read on a phone). */
function writeStepSummary(results: CheckResult[]): void {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;

  const rows = results.map((r) => {
    const speed = r.latencyMs === null ? '-' : `${r.latencyMs} ms`;
    return `| ${r.serviceId} | ${r.checkId} | ${LABELS[r.outcome].trim()} | ${speed} | ${r.message ?? ''} |`;
  });
  const table = ['| Service | Check | Result | Time | Detail |', '|---|---|---|---|---|', ...rows].join('\n');
  appendFileSync(summaryPath, `## Monitor dry run\n\n${table}\n`);
}

async function main(): Promise<void> {
  const results = await runAllChecks();
  printResults(results);
  writeStepSummary(results);
  // Realtime connections can keep the process alive, so end it explicitly.
  process.exit(0);
}

void main();
