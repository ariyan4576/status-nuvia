import { Octokit } from '@octokit/rest';
import type {
  Incident,
  IncidentStage,
  IncidentUpdate,
  IncidentsSnapshot,
  Maintenance,
  MaintenanceState,
  ServiceDefinition,
} from '@nuvia-status/shared';
import {
  parseAffectedServices,
  parseImpact,
  parseUpdateComment,
  parseUtcDateTime,
  readSection,
} from './incident-parser';

/** Only the team may announce things on a public repository. */
const TRUSTED = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);
const isTrusted = (association: string | undefined): boolean =>
association !== undefined && TRUSTED.has(association);
const LOOKBACK_DAYS = 45;
const DAY_MS = 86_400_000;

export interface RepoRef {
  owner: string;
  repo: string;
}

interface IssueLike {
  number: number;
  title: string;
  body?: string | null;
  state: string;
  created_at: string;
  closed_at: string | null;
  html_url: string;
  author_association?: string | undefined;
  pull_request?: unknown;
}

interface CommentLike {
  body?: string | null;
  created_at: string;
  author_association?: string | undefined;
}

export function readRepoRef(): RepoRef | null {
  const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
  return owner && repo ? { owner, repo } : null;
}

const cleanTitle = (title: string): string => title.replace(/^\[(incident|maintenance)\]\s*/i, '').trim() || title;

export function buildIncident(
  issue: IssueLike,
  comments: readonly CommentLike[],
  services: readonly ServiceDefinition[],
): Incident {
  const body = issue.body ?? '';
  const updates: IncidentUpdate[] = [
    { stage: 'investigating', message: readSection(body, 'What is happening?'), createdAt: issue.created_at },
  ];

  for (const comment of comments) {
    if (!isTrusted(comment.author_association)) continue;
    const parsed = parseUpdateComment(comment.body ?? '');
    if (parsed) updates.push({ ...parsed, createdAt: comment.created_at });
  }
  updates.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const last = updates[updates.length - 1];
  const resolved = issue.state === 'closed' || last?.stage === 'resolved';
  const resolvedAt = resolved ? (issue.closed_at ?? last?.createdAt ?? issue.created_at) : null;

  // A closed issue without a "Resolved:" comment still ends as resolved.
  if (resolved && resolvedAt && last?.stage !== 'resolved') {
    updates.push({ stage: 'resolved', message: '', createdAt: resolvedAt });
  }
  const stage: IncidentStage = resolved ? 'resolved' : (last?.stage ?? 'investigating');

  return {
    id: issue.number,
    title: cleanTitle(issue.title),
    stage,
    impact: parseImpact(readSection(body, 'Impact')),
    componentIds: parseAffectedServices(readSection(body, 'Affected services'), services),
    startedAt: issue.created_at,
    resolvedAt,
    updates,
    url: issue.html_url,
  };
}

export function buildMaintenance(
  issue: IssueLike,
  services: readonly ServiceDefinition[],
  now: Date,
): Maintenance | null {
  const body = issue.body ?? '';
  const startsAt = parseUtcDateTime(readSection(body, 'Starts (UTC)'));
  const endsAt = parseUtcDateTime(readSection(body, 'Ends (UTC)'));
  if (!startsAt || !endsAt) return null;

  let state: MaintenanceState = 'completed';
  if (issue.state !== 'closed') {
    if (now.getTime() < Date.parse(startsAt)) state = 'scheduled';
    else if (now.getTime() < Date.parse(endsAt)) state = 'in_progress';
  }

  return {
    id: issue.number,
    title: cleanTitle(issue.title),
    description: readSection(body, 'Details'),
    componentIds: parseAffectedServices(readSection(body, 'Affected services'), services),
    startsAt,
    endsAt,
    state,
    url: issue.html_url,
  };
}

export async function syncIncidents(
  token: string,
  ref: RepoRef,
  services: readonly ServiceDefinition[],
  now: Date,
): Promise<IncidentsSnapshot> {
  const octokit = new Octokit({ auth: token });
  const since = new Date(now.getTime() - LOOKBACK_DAYS * DAY_MS).toISOString();
  const list = (labels: string) =>
    octokit.paginate(octokit.rest.issues.listForRepo, { ...ref, state: 'all', labels, since, per_page: 100 });

  const incidents: Incident[] = [];
  for (const issue of await list('incident')) {
        if (issue.pull_request || !isTrusted(issue.author_association)) continue;
    const comments = await octokit.paginate(octokit.rest.issues.listComments, {
      ...ref,
      issue_number: issue.number,
      per_page: 100,
    });
    incidents.push(buildIncident(issue, comments, services));
  }

  const maintenances: Maintenance[] = [];
  for (const issue of await list('maintenance')) {
        if (issue.pull_request || !isTrusted(issue.author_association)) continue;
    const item = buildMaintenance(issue, services, now);
    if (item) maintenances.push(item);
  }

  incidents.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  maintenances.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return { schemaVersion: 1, generatedAt: now.toISOString(), incidents, maintenances };
        }
