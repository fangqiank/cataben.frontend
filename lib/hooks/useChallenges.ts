'use client';
import { useQuery } from '@tanstack/react-query';
import { getChallenges } from '@/lib/api/challenges';
import { queryKeys } from '@/lib/queryClient';

export function useChallenges() {
  return useQuery({ queryKey: queryKeys.challenges, queryFn: getChallenges });
}
