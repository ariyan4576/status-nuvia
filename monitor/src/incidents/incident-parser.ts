import type { IncidentImpact, IncidentStage, ServiceDefinition } from '@nuvia-status/shared';

const STAGES: readonly IncidentStage[] = ['investigating', 'identified', 'monitoring', 'resolved'];

const IMPACTS: Record<string, IncidentImpact> = {
  'degraded performance': 'degraded',
  'partial outage': 'partial_outage',
  'major outage': 'major_outage',
};

/** The text under one "### Heading" of an issue-form body. */
export function readSection(body: string, heading: string): string {
  const lines = body.replace(/\r/g, '').split('\n');
  const start = lines.findIndex((line) => line.trim().toLowerCase() === `### ${heading}`.toLowerCase());
  if (start === -1) return '';

  const collected: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('### ')) break;
    collected.push(line);
  }
  return collected.join('\n').trim();
}

/** Ticked "- [x] Name" lines, matched to services by name. */
export function parseAffectedServices(section: string, services: readonly ServiceDefinition[]): string[] {
  const ids: string[] = [];
  for (const line of section.split('\n')) {
    const match = /^- \[[xX]\]\s+(.+?)\s*$/.exec(line.trim());
    const name = match?.[1]?.toLowerCase();
    if (!name) continue;
    const service = services.find((item) => item.name.toLowerCase() === name);
    if (service) ids.push(service.id);
  }
  return ids;
}

export function parseImpact(section: string): IncidentImpact {
  return IMPACTS[section.trim().toLowerCase()] ?? 'degraded';
}

export interface ParsedUpdate {
  stage: IncidentStage;
  message: string;
}

/** "Identified: We found the cause" -> { stage, message }. Other comments return null. */
export function parseUpdateComment(body: string): ParsedUpdate | null {
  const match = /^\s*(investigating|identified|monitoring|resolved)\s*[:\-–—]\s*([\s\S]*)$/i.exec(body);
  const stage = match?.[1]?.toLowerCase() as IncidentStage | undefined;
  if (!stage || !STAGES.includes(stage)) return null;
  return { stage, message: (match?.[2] ?? '').trim() };
}

/** "2026-12-20 14:00" (UTC) -> ISO string, or null. */
export function parseUtcDateTime(text: string): string | null {
  const match = /(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/.exec(text);
  if (!match) return null;
  const iso = `${match[1]}T${match[2]}:00.000Z`;
  return Number.isNaN(Date.parse(iso)) ? null : iso;
}
