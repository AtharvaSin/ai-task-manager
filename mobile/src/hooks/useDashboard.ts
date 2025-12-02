import { useQuery } from '@tanstack/react-query';
import { dashboardService, DashboardData, DashboardStats, AIBriefing } from '../services/dashboardService';

// Query keys
export const dashboardKeys = {
  all: ['dashboard'] as const,
  data: () => [...dashboardKeys.all, 'data'] as const,
  stats: () => [...dashboardKeys.all, 'stats'] as const,
  briefing: () => [...dashboardKeys.all, 'briefing'] as const,
};

// Get full dashboard data
export function useDashboard() {
  return useQuery<DashboardData>({
    queryKey: dashboardKeys.data(),
    queryFn: () => dashboardService.getDashboardData(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
  });
}

// Get stats only
export function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: dashboardKeys.stats(),
    queryFn: () => dashboardService.getStats(),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

// Get AI briefing
export function useAIBriefing() {
  return useQuery<AIBriefing>({
    queryKey: dashboardKeys.briefing(),
    queryFn: () => dashboardService.getAIBriefing(),
    staleTime: 1000 * 60 * 30, // 30 minutes - briefing doesn't change often
    retry: 2,
  });
}
