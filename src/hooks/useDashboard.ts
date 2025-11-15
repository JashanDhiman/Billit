import useSWR from 'swr';
import { DashboardStats } from '@/types/dashboard';
import { ApiSuccess } from '@/types/api';
const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error('Failed');
    return r.json();
  });
export function useDashboard() {
  return useSWR<ApiSuccess<DashboardStats>>('/api/dashboard', fetcher, {
    refreshInterval: 30_000,
    revalidateOnFocus: true,
  });
}
