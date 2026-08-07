'use client';
import { useQuery } from '@tanstack/react-query';
import { getChallenge } from '@/lib/api/challenges';
import { queryKeys } from '@/lib/queryClient';

export function useChallenge(id: string) {
  return useQuery({ queryKey: queryKeys.challenge(id), queryFn: () => getChallenge(id), enabled: !!id });
}
