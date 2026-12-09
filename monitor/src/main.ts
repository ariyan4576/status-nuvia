import { appendFileSync } from 'node:fs';
import type { ComponentState, LatestSnapshot, ServiceDefinition } from '@nuvia-status/shared';
import { SERVICES } from '../../config/services.config';
import { runCheck } from './checks/check-runner';
import type { CheckResult } from './checks/check.types';
import { evaluateService, isServiceDue } from './evaluate/status-rules';
import { readEnv } from './lib/env';
import { log } from './lib/logger';
import { buildFeed } from './feeds/rss.builder';
import { readRepoRef, syncIncidents } from './incidents/github-issues.sync';
import {
  readLatest,
  readMonthlyHistory,
  writeIncidents,
  writeLatest,
  writeMonthlyHistory,
  writeTextFile,
} from './storage/data-branch.store';
import { applySamples, dayKey, emptyMonth, monthKey, type RunSample } from './storage/history-rollup';
const LABELS: Record<CheckResult['outcome'], string> = {
  ok: 'OK  ',
  slow: 'SLOW',
  fail: 'FAIL',
  skipped: 'SKIP',
};

async function runChecksFor(services: readonly ServiceDefinition[]): Promise<CheckResult[]> {
  // Services run side by side; the checks inside one service run one after another.
  const perService = await Promise.all(
    services.map(async (service) => {
      const results: CheckResult[] = [];
      for (const check of service.checks) {
        results.push(await runCheck(service.id, check));
      }
      return results;
    }),
  );
  return perService.flat();
}

function printResults(results: readonly CheckResult[]): void {
  for (const result of results) {
    const speed = result.latencyMs === null ? '' : ` ${result.latencyMs}ms`;
    const detail = result.message ? ` - ${result.message}` : '';
    log.info(`[${LABELS[result.outcome]}] ${result.serviceId} / ${result.checkId}${speed}${detail}`);
  }
}

/** Writes readable tables to the GitHub Actions run page (easy to read on a phone). */
function writeStepSummary(title: string, sections: readonly string[]): void {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  appendFileSync(summaryPath, `## ${title}\n\n${sections.join('\n\n')}\n`);
}

function resultsTable(results: readonly CheckResult[]): string {
  const rows = results.map((r) => {
    const speed = r.latencyMs === null ? '-' : `${r.latencyMs} ms`;
    return `| ${r.serviceId} | ${r.checkId} | ${LABELS[r.outcome].trim()} | ${speed} | ${r.message ?? ''} |`;
  });
  return ['| Service | Check | Result | Time | Detail |', '|---|---|---|---|---|', ...rows].join('\n');
}

function statesTable(states: readonly ComponentState[]): string {
  const rows = states.map((s) => `| ${s.id} | ${s.status} | ${s.since} | ${s.message ?? ''} |`);
  return ['| Service | Status | Since | Note |', '|---|---|---|---|', ...rows].join('\n');
}

/** No data folder: run every check once and only show the results. */
async function dryRun(): Promise<void> {
  const results = await runChecksFor(SERVICES);
  printResults(results);
  writeStepSummary('Monitor dry run', [resultsTable(results)]);
}

/** With a data folder: check what is due, judge it, and write the new snapshot. */
async function liveRun(dataDir: string): Promise<void> {
  const now = new Date();
  const previous = await readLatest(dataDir);
  const previousById = new Map((previous?.components ?? []).map((state) => [state.id, state]));

  const due = SERVICES.filter((service) => isServiceDue(service, previousById.get(service.id), now));
  const results = await runChecksFor(due);
  printResults(results);

  const components = SERVICES.map((service) => {
    const before = previousById.get(service.id);
    if (!due.includes(service)) {
      // Not due yet: keep the last known state (a service always has one once it was due).
      return before ?? evaluateService({ service, results: [], previous: undefined, now });
    }
    return evaluateService({
      service,
      results: results.filter((result) => result.serviceId === service.id),
      previous: before,
      now,
    });
  });

  const snapshot: LatestSnapshot = {
    schemaVersion: 1,
    generatedAt: now.toISOString(),
    components,
  };
  await writeLatest(dataDir, snapshot);

    // Add this run to today's totals (only services that were really measured count).
  const measuredIds = new Set(results.filter((r) => r.outcome !== 'skipped').map((r) => r.serviceId));
  const samples: RunSample[] = components
    .filter((state) => measuredIds.has(state.id))
    .map((state) => ({ serviceId: state.id, status: state.status }));
  const month = monthKey(now);
  const history = (await readMonthlyHistory(dataDir, month)) ?? emptyMonth(month);
  await writeMonthlyHistory(dataDir, applySamples(history, dayKey(now), samples));
    await publishIncidents(dataDir, now);
  
  writeStepSummary('Monitor run', [statesTable(components), resultsTable(results)]);
}


/** Copies announcements from GitHub Issues. A failure here never stops the status checks. */
async function publishIncidents(dataDir: string, now: Date): Promise<void> {
  const token = readEnv('GITHUB_TOKEN');
  const ref = readRepoRef();
  if (!token || !ref) return;

  try {
    const snapshot = await syncIncidents(token, ref, SERVICES, now);
    await writeIncidents(dataDir, snapshot);
    await writeTextFile(dataDir, 'feed.xml', buildFeed(snapshot.incidents, `https://${ref.owner}.github.io/${ref.repo}/`, now));
  } catch (error) {
    log.warn(`Could not update incidents: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function main(): Promise<void> {
  const dataDir = readEnv('STATUS_DATA_DIR');
  try {
    if (dataDir) await liveRun(dataDir);
    else await dryRun();
  } catch (error) {
    log.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
  // Realtime connections can keep the process alive, so end it explicitly.
  process.exit(0);
}

void main();
