import type { ServiceDefinition, ServiceGroup } from '@nuvia-status/shared';

export const GROUP_LABELS: Record<ServiceGroup, string> = {
  core: 'Nuvia',
  support: 'Support',
  third_party: 'Third-party services',
};

export const SERVICES: readonly ServiceDefinition[] = [
  // ---------- Nuvia ----------
  {
    id: 'web-app',
    name: 'Nuvia Web App',
    description: 'Opening and using Nuvia in your browser',
    group: 'core',
    intervalMinutes: 5,
    checks: [{ id: 'app-home', kind: 'http', urlEnv: 'NUVIA_APP_URL' }],
  },
  {
    id: 'accounts',
    name: 'Sign in & Accounts',
    description: 'Creating an account, signing in and resetting your password',
    group: 'core',
    intervalMinutes: 5,
    checks: [{ id: 'auth-health', kind: 'supabase-auth-health' }],
  },
  {
    id: 'feed-posts',
    name: 'Feed & Posts',
    description: 'Viewing, creating and reacting to posts',
    group: 'core',
    intervalMinutes: 5,
    checks: [{ id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'feed' } }],
  },
  {
    id: 'reels-stories',
    name: 'Reels & Stories',
    description: 'Watching and sharing reels and stories',
    group: 'core',
    intervalMinutes: 5,
    checks: [
      { id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'stories' } },
      { id: 'media-delivery', kind: 'http', urlEnv: 'NUVIA_MEDIA_PUBLIC_TEST_URL' },
    ],
  },
  {
    id: 'search-topics',
    name: 'Search & Topics',
    description: 'Searching and browsing topics',
    group: 'core',
    intervalMinutes: 5,
    checks: [{ id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'search' } }],
  },
  {
    id: 'profiles-circle',
    name: 'Profiles & Circle',
    description: 'Profiles, following, Circle and privacy settings',
    group: 'core',
    intervalMinutes: 5,
    checks: [{ id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'profiles' } }],
  },
  {
    id: 'messages-chat',
    name: 'Messages & Chat',
    description: 'Sending and receiving messages in real time',
    group: 'core',
    intervalMinutes: 5,
    checks: [
      { id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'messages' } },
      { id: 'realtime', kind: 'supabase-realtime' },
    ],
  },
  {
    id: 'notifications',
    name: 'Notifications',
    description: 'In-app notifications',
    group: 'core',
    intervalMinutes: 5,
    checks: [
      { id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'notifications' } },
      { id: 'realtime', kind: 'supabase-realtime' },
    ],
  },
  {
    id: 'media',
    name: 'Media Upload & Playback',
    description: 'Uploading and viewing photos and videos',
    group: 'core',
    intervalMinutes: 5,
    checks: [
      {
        id: 'upload-service',
        kind: 'http',
        urlEnv: 'NUVIA_MEDIA_WORKER_HEALTH_URL',
        // The upload service has no /health page yet: any answer from it means it is alive.
        expectedStatus: [200, 204, 401, 403, 404, 405],
      },
      { id: 'media-delivery', kind: 'http', urlEnv: 'NUVIA_MEDIA_PUBLIC_TEST_URL' },
    ],
  },

  // ---------- Support ----------
  {
    id: 'ai-assistant',
    name: 'AI Help Assistant',
    description: 'The assistant that answers questions in the Help Center',
    group: 'support',
    // It sleeps when idle on the free hosting plan, so check it rarely and allow a slow wake-up.
    intervalMinutes: 60,
    checks: [
      {
        id: 'assistant-health',
        kind: 'http',
        urlEnv: 'NUVIA_ASSISTANT_HEALTH_URL',
        timeoutMs: 75_000,
        slowMs: 120_000,
        // No /health page yet: any answer means the server is up.
        expectedStatus: [200, 204, 404, 405],
      },
    ],
  },
  {
    id: 'help-center',
    name: 'Help Center',
    description: 'Articles, contact form and the assistant page',
    group: 'support',
    intervalMinutes: 5,
    checks: [{ id: 'help-home', kind: 'http', urlEnv: 'NUVIA_HELP_URL' }],
  },

  // ---------- Third-party services ----------
  {
    id: 'translation',
    name: 'Translation',
    description: 'Translating posts and comments (provided by MyMemory)',
    group: 'third_party',
    intervalMinutes: 15,
    maxSeverity: 'degraded',
    checks: [
      {
        id: 'translate-api',
        kind: 'http',
        url: 'https://api.mymemory.translated.net/get?q=hello&langpair=en|bn',
      },
    ],
  },
  {
    id: 'location',
    name: 'Location search',
    description: 'Searching places and nearby locations (provided by OpenStreetMap)',
    group: 'third_party',
    intervalMinutes: 15,
    maxSeverity: 'degraded',
    checks: [
            {
        id: 'nearby-places',
        kind: 'http',
        url: 'https://overpass-api.de/api/status',
        timeoutMs: 25_000,
        slowMs: 20_000,
      },
      { id: 'place-search', kind: 'http', url: 'https://nominatim.openstreetmap.org/status.php' },
    ],
  },
];
