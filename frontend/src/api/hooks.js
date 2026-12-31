import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client.js';

/** The logged-in user, or null when there is no session. */
export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return (await api('/me')).user;
      } catch (err) {
        if (err.status === 401) return null;
        throw err;
      }
    },
  });
}

export function useDashboard() {
  return useQuery({ queryKey: ['dashboard'], queryFn: () => api('/dashboard') });
}

export function useAchievements() {
  return useQuery({ queryKey: ['achievements'], queryFn: async () => (await api('/achievements')).achievements });
}

export function useQuests(filters) {
  const search = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
  return useQuery({
    queryKey: ['quests', search],
    queryFn: async () => (await api(`/quests?${search}`)).quests,
  });
}

/** A change to the user's data: refetch everything that could show it. */
export function useApiMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSettled: () => queryClient.invalidateQueries() });
}

/** Login, register and logout: drop all cached data so accounts never mix. */
export function useSessionMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'me' });
      queryClient.setQueryData(['me'], data?.user ?? null);
    },
  });
}
