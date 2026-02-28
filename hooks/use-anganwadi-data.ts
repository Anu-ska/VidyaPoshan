import useSWR from 'swr';
import { APIResponse, PaginatedResponse, AnganwadiCenter, Alert, FoodStock, DashboardStats, CenterPerformance, AlertStatistics } from '@/lib/types';
import { analyticsAPI, centersAPI, alertsAPI, stockAPI } from '@/lib/api-client';

const fetcher = (url: string) =>
  fetch(url, {
    headers: {
      Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('auth_token') : ''}`,
    },
  }).then(r => r.json());

// Hook for dashboard data
export function useDashboardData() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/analytics/dashboard',
    fetcher,
    { revalidateOnFocus: false, revalidateOnReconnect: false }
  );

  return {
    dashboard: data?.data as DashboardStats | undefined,
    isLoading,
    error,
    mutate,
  };
}

// Hook for alerts
export function useAlerts(filters?: any) {
  const params = new URLSearchParams();
  if (filters?.status) params.append('status', filters.status);
  if (filters?.severity) params.append('severity', filters.severity);
  if (filters?.centerId) params.append('center_id', filters.centerId);

  const { data, error, isLoading, mutate } = useSWR(
    `/api/alerts?${params.toString()}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    alerts: data?.data as Alert[] | undefined,
    total: data?.total,
    isLoading,
    error,
    mutate,
  };
}

// Hook for centers
export function useCenters(filters?: any) {
  const params = new URLSearchParams();
  if (filters?.state) params.append('state', filters.state);
  if (filters?.district) params.append('district', filters.district);
  if (filters?.isActive !== undefined) params.append('is_active', String(filters.isActive));

  const { data, error, isLoading, mutate } = useSWR(
    `/api/centers?${params.toString()}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    centers: data?.data as AnganwadiCenter[] | undefined,
    total: data?.total,
    isLoading,
    error,
    mutate,
  };
}

// Hook for single center
export function useCenter(centerId: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    centerId ? `/api/centers/${centerId}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    center: data?.data as AnganwadiCenter | undefined,
    isLoading,
    error,
    mutate,
  };
}

// Hook for stock
export function useStock(centerId?: string) {
  const { data, error, isLoading, mutate } = useSWR(
    `/api/stock${centerId ? `?center_id=${centerId}` : ''}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    stock: data?.data as FoodStock[] | undefined,
    isLoading,
    error,
    mutate,
  };
}

// Hook for low stock items
export function useLowStock() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/stock/low-stock',
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    lowStockItems: data?.data as FoodStock[] | undefined,
    isLoading,
    error,
    mutate,
  };
}

// Hook for center performance
export function useCenterPerformance() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/analytics/center-performance',
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    performance: data?.data as CenterPerformance[] | undefined,
    isLoading,
    error,
    mutate,
  };
}

// Hook for alert statistics
export function useAlertStatistics() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/analytics/alert-stats',
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    stats: data?.data as AlertStatistics | undefined,
    isLoading,
    error,
    mutate,
  };
}

// Hook for authentication
export function useAuth() {
  const { data, error, isLoading, mutate } = useSWR(
    () => typeof window !== 'undefined' ? '/api/auth/profile' : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const user = data?.data;
  const isAuthenticated = !!user;

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    mutate,
  };
}

// Hook for regional summary
export function useRegionalSummary(state?: string) {
  const { data, error, isLoading, mutate } = useSWR(
    `/api/analytics/regional-summary${state ? `?state=${state}` : ''}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    summary: data?.data,
    isLoading,
    error,
    mutate,
  };
}

// Hook for metrics
export function useMetrics(centerId?: string, startDate?: string, endDate?: string) {
  const params = new URLSearchParams();
  if (centerId) params.append('center_id', centerId);
  if (startDate) params.append('start_date', startDate);
  if (endDate) params.append('end_date', endDate);

  const { data, error, isLoading, mutate } = useSWR(
    `/api/analytics/metrics?${params.toString()}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  return {
    metrics: data?.data,
    isLoading,
    error,
    mutate,
  };
}
