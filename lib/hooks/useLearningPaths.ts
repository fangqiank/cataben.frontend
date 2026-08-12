'use client';

import { useQuery } from '@tanstack/react-query';
import { getLearningPaths, getLearningPathDetail } from '@/lib/api/paths';
import { queryKeys } from '@/lib/queryClient';

export function useLearningPaths() {
  return useQuery({ queryKey: queryKeys.learningPaths, queryFn: getLearningPaths });
}

export function useLearningPathDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.learningPathDetail(id),
    queryFn: () => getLearningPathDetail(id),
    enabled: !!id,
  });
}
