import {
  FAILURES_BEFORE_OUTAGE,
  SERVICE_DUE_TOLERANCE_MS,
  SINGLE_CONFIRMATION_INTERVAL_MINUTES,
  severityOf,
  type ComponentState,
  type ComponentStatus,
  type ServiceDefinition,
} from '@nuvia-status/shared';
import type { CheckResult } from '../checks/check.types';

export interface EvaluateInput {
  service: ServiceDefinition;
  /** This run's results for this service */
  results: readonly CheckResult[];
  previous: ComponentState | undefined;
  now: Date;
}

/** Frequent services need two bad runs in a row; rarely checked ones are confirmed by the retry. */
function failuresRequired(service: ServiceDefinition): number {
  return service.intervalMinutes >= SINGLE_CONFIRMATION_INTERVAL_MINUTES ? 1 : FAILURES_BEFORE_OUTAGE;
}

export function unknownState(serviceId: string, nowIso: string): ComponentState {
  return {
    id: serviceId,
    status: 'unknown',
    since: nowIso,
    consecutiveFailures: 0,
    lastCheckedAt: nowIso,
    latencyMs: null,
    message: 'No data yet',
  };
}

/** Is it time to check this service again? */
export function isServiceDue(
  service: ServiceDefinition,
  previous: ComponentState | undefined,
  now: Date,
): boolean {
  if (!previous) return true;
  const elapsedMs = now.getTime() - Date.parse(previous.lastCheckedAt);
  return elapsedMs >= service.intervalMinutes * 60_000 - SERVICE_DUE_TOLERANCE_MS;
}

/** Turns this run's check results into the service's new state. */
export function evaluateService({ service, results, previous, now }: EvaluateInput): ComponentState {
  const nowIso = now.toISOString();
  const measured = results.filter((result) => result.outcome !== 'skipped');

  // Nothing could be measured (for example a missing setting): keep what we knew.
  if (measured.length === 0) return previous ?? unknownState(service.id, nowIso);

  const failures = measured.filter((result) => result.outcome === 'fail');
  const slow = measured.filter((result) => result.outcome === 'slow');

  let observed: ComponentStatus;
  if (failures.length === measured.length) observed = 'major_outage';
  else if (failures.length > 0) observed = 'partial_outage';
  else if (slow.length > 0) observed = 'degraded';
  else observed = 'operational';

  const consecutiveFailures = failures.length > 0 ? (previous?.consecutiveFailures ?? 0) + 1 : 0;

  // A first bad run is not trusted yet: keep the old status until it repeats.
  const confirmed = failures.length === 0 || consecutiveFailures >= failuresRequired(service);
  let status: ComponentStatus = confirmed ? observed : (previous?.status ?? 'unknown');

  // Outside services we cannot fix never show worse than their cap.
  if (service.maxSeverity && severityOf(status) > severityOf(service.maxSeverity)) {
    status = service.maxSeverity;
  }

  const latencies = measured.map((result) => result.latencyMs).filter((ms): ms is number => ms !== null);

  return {
    id: service.id,
    status,
    since: previous && previous.status === status ? previous.since : nowIso,
    consecutiveFailures,
    lastCheckedAt: nowIso,
    latencyMs: latencies.length > 0 ? Math.max(...latencies) : null,
    message:
      failures.length > 0
        ? failures
            .map((result) => `${result.checkId}: ${result.message ?? 'failed'}`)
            .join('; ')
            .slice(0, 300)
        : null,
  };
}
