import type { ServiceDefinition, ServiceGroup } from '@nuvia-status/shared';

export const GROUP_LABELS: Record<ServiceGroup, string> = {
  core: 'Platform',
  content: 'Content',
  social: 'Social',
  support: 'Support',
};

export const SERVICES: readonly ServiceDefinition[] = [
  // ---------- Platform ----------
  {
    id: 'web-app',
    name: 'Web App',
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

  // ---------- Content ----------
  {
    id: 'feed',
    name: 'Feed & Recommendations',
    description: 'Your For You and Following feeds',
    group: 'content',
    intervalMinutes: 5,
    checks: [{ id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'feed' } }],
  },
  {
    id: 'posts',
    name: 'Posts',
    description: 'Creating, viewing, liking, commenting on and saving posts',
    group: 'content',
    intervalMinutes: 5,
    checks: [{ id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'posts' } }],
  },
  {
    id: 'reels',
    name: 'Reels',
    description: 'Watching and sharing reels',
    group: 'content',
    intervalMinutes: 5,
    checks: [
      { id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'reels' } },
      { id: 'media-delivery', kind: 'http', urlEnv: 'NUVIA_MEDIA_PUBLIC_TEST_URL' },
    ],
  },
  {
    id: 'stories',
    name: 'Stories',
    description: 'Viewing and sharing stories',
    group: 'content',
    intervalMinutes: 5,
    checks: [
      { id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'stories' } },
      { id: 'media-delivery', kind: 'http', urlEnv: 'NUVIA_MEDIA_PUBLIC_TEST_URL' },
    ],
  },
  {
    id: 'search',
    name: 'Search & Topics',
    description: 'Searching and browsing topics',
    group: 'content',
    intervalMinutes: 5,
    checks: [{ id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'search' } }],
  },
  {
    id: 'media',
    name: 'Media Upload',
    description: 'Uploading and loading photos and videos',
    group: 'content',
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

  // ---------- Social ----------
  {
    id: 'messaging',
    name: 'Messaging',
    description: 'Sending and receiving messages in real time',
    group: 'social',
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
    group: 'social',
    intervalMinutes: 5,
    checks: [
      { id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'notifications' } },
      { id: 'realtime', kind: 'supabase-realtime' },
    ],
  },
  {
    id: 'profiles-circle',
    name: 'Profiles & Circle',
    description: 'Profiles, following, Circle and privacy settings',
    group: 'social',
    intervalMinutes: 5,
    checks: [{ id: 'database-read', kind: 'supabase-rpc', rpc: 'nuvia_health', args: { p_area: 'profiles' } }],
  },

  // ---------- Support ----------
  {
    id: 'ai-assistant',
    name: 'AI Support Assistant',
    description: 'The assistant that answers questions in the Help Center',
    group: 'support',
    // It sleeps when idle on the free hosting plan, so check it rarely and allow a slow wake-up.
    intervalMinutes: 60,
    checks: [
      {
        id: 'assistant-health',
        kind: 'http',
        urlEnv: 'NUVIA_ASSISTANT_HEALTH_URL',
        timeoutMs: 90_000,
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
];
