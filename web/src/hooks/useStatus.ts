import { useQuery } from '@tanstack/react-query';
import { fetchLatest } from '@/api/status.api';
import { SITE } from '@/config/site.config';

export const useStatus = () =>
  useQuery({ queryKey: ['latest'], queryFn: fetchLatest, refetchInterval: SITE.refreshMs, retry: 2 });
