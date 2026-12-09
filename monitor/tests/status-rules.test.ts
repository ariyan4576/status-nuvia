import type { ComponentState, ServiceDefinition } from '@nuvia-status/shared';
import { describe, expect, it } from 'vitest';
import type { CheckOutcome, CheckResult } from '../src/checks/check.types';
import { evaluateService, isServiceDue, unknownState } from '../src/evaluate/status-rules';

const NOW = new Date('2026-12-09T10:00:00.000Z');
const EARLIER = '2026-12-09T09:55:00.000Z';

function service(overrides: Partial<ServiceDefinition> = {}): ServiceDefinition {
  return {
    id: 'svc',
    name: 'Service',
    description: 'Test service',
    group: 'core',
    intervalMinutes: 5,
    checks: [],
    ...overrides,
  };
}

function result(checkId: string, outcome: CheckOutcome, latencyMs: number | null = 100): CheckResult {
  return {
    serviceId: 'svc',
    checkId,
    outcome,
    latencyMs,
    httpStatus: null,
    message: outcome === 'fail' ? 'broken' : null,
    checkedAt: NOW.toISOString(),
  };
}

function state(overrides: Partial<ComponentState> = {}): ComponentState {
  return {
    id: 'svc',
    status: 'operational',
    since: EARLIER,
    consecutiveFailures: 0,
    lastCheckedAt: EARLIER,
    latencyMs: 100,
    message: null,
    ...overrides,
  };
}

describe('evaluateService', () => {
  it('is operational when every check passes', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'ok'), result('b', 'ok')],
      previous: undefined,
      now: NOW,
    });
    expect(next.status).toBe('operational');
    expect(next.consecutiveFailures).toBe(0);
  });

  it('is degraded when a check is slow', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'ok'), result('b', 'slow', 5000)],
      previous: state(),
      now: NOW,
    });
    expect(next.status).toBe('degraded');
    expect(next.latencyMs).toBe(5000);
  });

  it('does not trust a first failure', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'fail')],
      previous: state(),
      now: NOW,
    });
    expect(next.status).toBe('operational');
    expect(next.consecutiveFailures).toBe(1);
    expect(next.message).toContain('a: broken');
  });

  it('reports a major outage after two failed runs in a row', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'fail')],
      previous: state({ consecutiveFailures: 1 }),
      now: NOW,
    });
    expect(next.status).toBe('major_outage');
    expect(next.since).toBe(NOW.toISOString());
  });

  it('reports a partial outage when only some checks fail', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'ok'), result('b', 'fail')],
      previous: state({ consecutiveFailures: 1 }),
      now: NOW,
    });
    expect(next.status).toBe('partial_outage');
  });

  it('recovers immediately and resets the failure count', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'ok')],
      previous: state({ status: 'major_outage', consecutiveFailures: 4 }),
      now: NOW,
    });
    expect(next.status).toBe('operational');
    expect(next.consecutiveFailures).toBe(0);
    expect(next.since).toBe(NOW.toISOString());
  });

  it('keeps the old "since" time while the status stays the same', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'ok')],
      previous: state(),
      now: NOW,
    });
    expect(next.since).toBe(EARLIER);
  });

  it('confirms rarely checked services after one failed run', () => {
    const next = evaluateService({
      service: service({ intervalMinutes: 60 }),
      results: [result('a', 'fail')],
      previous: state(),
      now: NOW,
    });
    expect(next.status).toBe('major_outage');
  });

  it('never shows worse than the service cap', () => {
    const next = evaluateService({
      service: service({ maxSeverity: 'degraded' }),
      results: [result('a', 'fail')],
      previous: state({ consecutiveFailures: 1 }),
      now: NOW,
    });
    expect(next.status).toBe('degraded');
  });

  it('ignores skipped checks', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'ok'), result('b', 'skipped', null)],
      previous: undefined,
      now: NOW,
    });
    expect(next.status).toBe('operational');
  });

  it('keeps the previous state when nothing could be measured', () => {
    const before = state({ status: 'degraded' });
    const next = evaluateService({
      service: service(),
      results: [result('a', 'skipped', null)],
      previous: before,
      now: NOW,
    });
    expect(next).toEqual(before);
  });

  it('starts as unknown when nothing could be measured and nothing is known', () => {
    const next = evaluateService({
      service: service(),
      results: [result('a', 'skipped', null)],
      previous: undefined,
      now: NOW,
    });
    expect(next).toEqual(unknownState('svc', NOW.toISOString()));
  });
});

describe('isServiceDue', () => {
  it('is due when it was never checked', () => {
    expect(isServiceDue(service(), undefined, NOW)).toBe(true);
  });

  it('is due after its interval, allowing a small scheduling delay', () => {
    expect(isServiceDue(service(), state({ lastCheckedAt: '2026-12-09T09:55:30.000Z' }), NOW)).toBe(true);
  });

  it('is not due too early', () => {
    const hourly = service({ intervalMinutes: 60 });
    expect(isServiceDue(hourly, state({ lastCheckedAt: '2026-12-09T09:30:00.000Z' }), NOW)).toBe(false);
  });
});
