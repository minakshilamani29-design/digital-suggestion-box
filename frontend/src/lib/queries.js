import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiFetch } from './api';

export const queryKeys = {
  publicOverview: ['public', 'overview'],
  stats: ['dashboard', 'stats'],
  byDepartment: ['dashboard', 'by-department'],
  byCategory: ['dashboard', 'by-category'],
  trend: (range) => ['dashboard', 'trend', range],
  suggestions: (params) => ['suggestions', params],
};

/**
 * Public, aggregate-only figures used by the homepage stats strip and the
 * departments directory. No personal suggestion data is exposed.
 */
export function usePublicOverview() {
  return useQuery({
    queryKey: queryKeys.publicOverview,
    queryFn: async () => (await apiFetch('/public/overview', { auth: false })).data,
    staleTime: 60_000,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.stats,
    queryFn: async () => (await apiFetch('/dashboard/stats')).data,
    staleTime: 15_000,
  });
}

export function useByDepartment() {
  return useQuery({
    queryKey: queryKeys.byDepartment,
    queryFn: async () => (await apiFetch('/dashboard/by-department')).data,
    staleTime: 30_000,
  });
}

export function useByCategory() {
  return useQuery({
    queryKey: queryKeys.byCategory,
    queryFn: async () => (await apiFetch('/dashboard/by-category')).data,
    staleTime: 30_000,
  });
}

export function useTrend(range) {
  return useQuery({
    queryKey: queryKeys.trend(range),
    queryFn: async () => {
      const response = await apiFetch(`/dashboard/trend?range=${encodeURIComponent(range)}`);
      return { series: response.data, meta: response.meta };
    },
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}

export function useSuggestions(params) {
  const normalized = {
    status: params.status || '',
    departmentId: params.departmentId || '',
    category: params.category || '',
    search: params.search || '',
    page: params.page || 1,
    limit: params.limit || 10,
    sort: params.sort || 'newest',
  };

  return useQuery({
    queryKey: queryKeys.suggestions(normalized),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      Object.entries(normalized).forEach(([key, value]) => {
        if (value !== '' && value !== undefined && value !== null) {
          searchParams.set(key, String(value));
        }
      });

      const response = await apiFetch(`/suggestions?${searchParams.toString()}`);
      return { items: response.data, meta: response.meta };
    },
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });
}

function useInvalidateSuggestionData() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['suggestions'] });
  };
}

export function useUpdateSuggestion() {
  const invalidate = useInvalidateSuggestionData();

  return useMutation({
    mutationFn: async ({ id, ...body }) => {
      const response = await apiFetch(`/suggestions/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body,
      });
      return response.data;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteSuggestion() {
  const invalidate = useInvalidateSuggestionData();

  return useMutation({
    mutationFn: async (id) => {
      const response = await apiFetch(`/suggestions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      return response.data;
    },
    onSuccess: invalidate,
  });
}
