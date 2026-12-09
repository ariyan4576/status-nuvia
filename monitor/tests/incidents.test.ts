import { describe, expect, it } from 'vitest';
import { SERVICES } from '../../config/services.config';
import { buildIncident } from '../src/incidents/github-issues.sync';
import {
  parseAffectedServices,
  parseImpact,
  parseUpdateComment,
  parseUtcDateTime,
  readSection,
} from '../src/incidents/incident-parser';

const BODY = `### Affected services

- [x] Posts
- [ ] Reels
- [x] Messaging

### Impact

Partial outage

### What is happening?

Posts are loading slowly.
`;

describe('incident parser', () => {
  it('reads a section', () => {
    expect(readSection(BODY, 'Impact')).toBe('Partial outage');
    expect(readSection(BODY, 'Missing')).toBe('');
  });

  it('maps ticked services to ids', () => {
    expect(parseAffectedServices(readSection(BODY, 'Affected services'), SERVICES)).toEqual([
      'posts',
      'messaging',
    ]);
  });

  it('maps impact text', () => {
    expect(parseImpact('Major outage')).toBe('major_outage');
    expect(parseImpact('something else')).toBe('degraded');
  });

  it('reads update comments', () => {
    expect(parseUpdateComment('Identified: found the cause')).toEqual({
      stage: 'identified',
      message: 'found the cause',
    });
    expect(parseUpdateComment('thanks for the update')).toBeNull();
  });

  it('reads UTC date times', () => {
    expect(parseUtcDateTime('2026-12-20 14:00')).toBe('2026-12-20T14:00:00.000Z');
    expect(parseUtcDateTime('tomorrow')).toBeNull();
  });
});

describe('buildIncident', () => {
  const issue = {
    number: 7,
    title: '[Incident] Slow posts',
    body: BODY,
    state: 'open',
    created_at: '2026-12-09T10:00:00Z',
    closed_at: null,
    html_url: 'https://github.com/example/repo/issues/7',
    author_association: 'OWNER',
  };

  it('builds an open incident and ignores untrusted comments', () => {
    const incident = buildIncident(
      issue,
      [
        { body: 'Identified: cache problem', created_at: '2026-12-09T10:10:00Z', author_association: 'OWNER' },
        { body: 'Resolved: fake', created_at: '2026-12-09T10:20:00Z', author_association: 'NONE' },
      ],
      SERVICES,
    );
    expect(incident.title).toBe('Slow posts');
    expect(incident.stage).toBe('identified');
    expect(incident.impact).toBe('partial_outage');
    expect(incident.resolvedAt).toBeNull();
    expect(incident.updates.length).toBe(2);
  });

  it('marks a closed issue as resolved', () => {
    const incident = buildIncident(
      { ...issue, state: 'closed', closed_at: '2026-12-09T11:00:00Z' },
      [],
      SERVICES,
    );
    expect(incident.stage).toBe('resolved');
    expect(incident.resolvedAt).toBe('2026-12-09T11:00:00Z');
    expect(incident.updates[incident.updates.length - 1]?.stage).toBe('resolved');
  });
});
