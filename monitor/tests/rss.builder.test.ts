import type { Incident } from '@nuvia-status/shared';
import { describe, expect, it } from 'vitest';
import { buildFeed } from '../src/feeds/rss.builder';

const incident: Incident = {
  id: 3,
  title: 'Posts & Reels <slow>',
  stage: 'identified',
  impact: 'degraded',
  componentIds: ['posts'],
  startedAt: '2026-12-09T10:00:00.000Z',
  resolvedAt: null,
  updates: [
    { stage: 'investigating', message: 'Looking into it', createdAt: '2026-12-09T10:00:00.000Z' },
    { stage: 'identified', message: 'Found it', createdAt: '2026-12-09T10:30:00.000Z' },
  ],
  url: 'https://github.com/example/repo/issues/3',
};

describe('buildFeed', () => {
  it('escapes text and lists the newest update first', () => {
    const xml = buildFeed([incident], 'https://example.com/', new Date('2026-12-09T11:00:00.000Z'));
    expect(xml.includes('Posts &amp; Reels &lt;slow&gt;')).toBe(true);
    expect(xml.indexOf('[Identified]')).toBeLessThan(xml.indexOf('[Investigating]'));
  });
});
