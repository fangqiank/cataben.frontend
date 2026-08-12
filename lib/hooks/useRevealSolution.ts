'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { revealSolution } from '@/lib/api/challenges';
import { queryKeys } from '@/lib/queryClient';

export function useRevealSolution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (challengeId: string) => revealSolution(challengeId),
    onSuccess: () => {
      // 消耗了一次全局 reveal → 刷新当前用户，使剩余次数（TopBar 与本题工具栏）同步更新。
      qc.invalidateQueries({ queryKey: queryKeys.currentUser });
    },
  });
}
