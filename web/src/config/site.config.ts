export const SITE = {
  appUrl: 'https://nuviaweb.pages.dev',
  helpUrl: 'https://help-nuvia.pages.dev',
  contactUrl: 'https://help-nuvia.pages.dev/en/contact/',
  repo: 'ariyan4576/status-nuvia',
  dataBranch: 'status-data',
  refreshMs: 60_000,
} as const;

/** Where the monitor publishes its data files. */
export const DATA_BASE_URL = `https://raw.githubusercontent.com/${SITE.repo}/${SITE.dataBranch}`;

export const FEED_URL = `${DATA_BASE_URL}/feed.xml`;
