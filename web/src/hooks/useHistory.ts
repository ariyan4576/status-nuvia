import { useQuery } from '@tanstack/react-query';
import { fetchHistory } from '@/api/history.api';

export const useHistory = () =>
  useQuery({ queryKey: ['history'], queryFn: () => fetchHistory(), refetchInterval: 5 * 60_000, retry: 1 });
