import { isSnapshotStale, worstStatus, type ComponentStatus } from '@nuvia-status/shared';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/common/Skeleton';
import { ActiveIncidents } from '@/components/incidents/ActiveIncidents';
import { MaintenanceNotice } from '@/components/incidents/MaintenanceNotice';
import { PastIncidents } from '@/components/incidents/PastIncidents';
import { PageShell } from '@/components/layout/PageShell';
import { ComponentGroupList } from '@/components/status/ComponentGroupList';
import { OverallStatusBanner } from '@/components/status/OverallStatusBanner';
import { StaleDataNotice } from '@/components/status/StaleDataNotice';
import { useHistory } from '@/hooks/useHistory';
import { useIncidents } from '@/hooks/useIncidents';
import { useNow } from '@/hooks/useNow';
import { useStatus } from '@/hooks/useStatus';
import { effectiveStatus } from '@/lib/effective-status';

export default function App() {
  const status = useStatus();
  const incidents = useIncidents();
  const history = useHistory();
  const now = useNow();

  if (status.isPending) {
    return (
      <PageShell>
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </PageShell>
    );
  }

  if (status.isError || !status.data) {
    const message = status.error instanceof Error ? status.error.message : 'Unknown error';
    return (
      <PageShell>
        <ErrorState message={message} onRetry={() => void status.refetch()} />
      </PageShell>
    );
  }

  const snapshot = status.data;
  const incidentData = incidents.data;
  const stale = isSnapshotStale(snapshot.generatedAt, now);
  // Never claim "all systems operational" on old data.
  const overall: ComponentStatus = stale
    ? 'unknown'
    : worstStatus(snapshot.components.map((c) => effectiveStatus(c.id, c.status, incidentData)));

  return (
    <PageShell>
      {stale && <StaleDataNotice generatedAt={snapshot.generatedAt} />}
      <OverallStatusBanner status={overall} checkedAt={snapshot.generatedAt} />
      <ActiveIncidents incidents={incidentData?.incidents ?? []} />
      <MaintenanceNotice maintenances={incidentData?.maintenances ?? []} />
      <ComponentGroupList snapshot={snapshot} incidents={incidentData} history={history.data} />
      <PastIncidents incidents={incidentData?.incidents ?? []} />
    </PageShell>
  );
}
