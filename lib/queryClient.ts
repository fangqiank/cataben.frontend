import { QueryClient } from '@tanstack/react-query';

export const queryKeys = {
  challenges: ['challenges'] as const,
  challenge: (id: string) => ['challenge', id] as const,
  currentUser: ['currentUser'] as const,
};

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
    },
  });
}
