import { describe, expect, it } from 'vitest';
import { applySamples, dayKey, emptyMonth, monthKey } from '../src/storage/history-rollup';

const DAY = '2026-12-09';

describe('applySamples', () => {
  it('starts a new day for a service', () => {
    const next = applySamples(emptyMonth('2026-12'), DAY, [{ serviceId: 'a', status: 'operational' }]);
    expect(next.components.a).toEqual([
      { date: DAY, checks: 1, failures: 0, slowChecks: 0, uptimePercent: 100, worstStatus: 'operational' },
    ]);
  });

  it('counts confirmed outages as downtime', () => {
    let history = emptyMonth('2026-12');
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'operational' }]);
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'major_outage' }]);
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'partial_outage' }]);
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'operational' }]);

    const day = history.components.a?.[0];
    expect(day?.checks).toBe(4);
    expect(day?.failures).toBe(2);
    expect(day?.uptimePercent).toBe(50);
    expect(day?.worstStatus).toBe('major_outage');
  });

  it('counts degraded runs separately and still treats them as up', () => {
    let history = emptyMonth('2026-12');
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'degraded' }]);
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'operational' }]);

    const day = history.components.a?.[0];
    expect(day?.slowChecks).toBe(1);
    expect(day?.failures).toBe(0);
    expect(day?.uptimePercent).toBe(100);
    expect(day?.worstStatus).toBe('degraded');
  });

  it('rounds the uptime percentage to two decimals', () => {
    let history = emptyMonth('2026-12');
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'major_outage' }]);
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'operational' }]);
    history = applySamples(history, DAY, [{ serviceId: 'a', status: 'operational' }]);

    expect(history.components.a?.[0]?.uptimePercent).toBe(66.67);
  });

  it('ignores unknown statuses', () => {
    const next = applySamples(emptyMonth('2026-12'), DAY, [{ serviceId: 'a', status: 'unknown' }]);
    expect(next.components.a).toBeUndefined();
  });

  it('keeps other services and days, sorted by date', () => {
    let history = emptyMonth('2026-12');
    history = applySamples(history, '2026-12-10', [{ serviceId: 'a', status: 'operational' }]);
    history = applySamples(history, '2026-12-09', [
      { serviceId: 'a', status: 'operational' },
      { serviceId: 'b', status: 'operational' },
    ]);

    expect(history.components.a?.map((day) => day.date)).toEqual(['2026-12-09', '2026-12-10']);
    expect(history.components.b?.length).toBe(1);
  });

  it('does not change the history it was given', () => {
    const original = emptyMonth('2026-12');
    applySamples(original, DAY, [{ serviceId: 'a', status: 'operational' }]);
    expect(original.components).toEqual({});
  });
});

describe('date keys', () => {
  it('uses UTC dates', () => {
    const date = new Date('2026-12-09T23:59:00.000Z');
    expect(dayKey(date)).toBe('2026-12-09');
    expect(monthKey(date)).toBe('2026-12');
  });
});
