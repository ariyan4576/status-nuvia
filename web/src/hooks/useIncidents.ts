import { useQuery } from '@tanstack/react-query';
import { fetchIncidents } from '@/api/incidents.api';
import { SITE } from '@/config/site.config';

export const useIncidents = () =>
  useQuery({ queryKey: ['incidents'], queryFn: fetchIncidents, refetchInterval: SITE.refreshMs, retry: 1 });
