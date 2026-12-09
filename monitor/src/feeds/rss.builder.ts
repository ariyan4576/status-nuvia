import type { Incident } from '@nuvia-status/shared';

const escapeXml = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const STAGE_TITLES = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
} as const;

/** One feed item per incident update, newest first. */
export function buildFeed(incidents: readonly Incident[], siteUrl: string, now: Date): string {
  const entries = incidents
    .flatMap((incident) => incident.updates.map((update) => ({ incident, update })))
    .sort((a, b) => b.update.createdAt.localeCompare(a.update.createdAt))
    .slice(0, 50);

  const items = entries
    .map(({ incident, update }) =>
      [
        '    <item>',
        `      <title>${escapeXml(`[${STAGE_TITLES[update.stage]}] ${incident.title}`)}</title>`,
        `      <link>${escapeXml(incident.url)}</link>`,
        `      <guid isPermaLink="false">${incident.id}-${update.stage}-${escapeXml(update.createdAt)}</guid>`,
        `      <pubDate>${new Date(update.createdAt).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(update.message || STAGE_TITLES[update.stage])}</description>`,
        '    </item>',
      ].join('\n'),
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Nuvia Status</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Incidents and maintenance announcements for Nuvia</description>
    <lastBuildDate>${now.toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}
