'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { claimQuest, getActiveQuests } from '@/lib/api/quest';
import { queryKeys } from '@/lib/queryClient';

export function useActiveQuests() {
  return useQuery({ queryKey: queryKeys.activeQuests, queryFn: getActiveQuests });
}

export function useClaimQuest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userQuestId: string) => claimQuest(userQuestId),
    onSuccess: () => {
      // 领奖后 quest 状态与用户 XP 都变了，两者都要刷新（XP 变化驱动 ProfileStrip 重算）。
      qc.invalidateQueries({ queryKey: queryKeys.activeQuests });
      qc.invalidateQueries({ queryKey: queryKeys.currentUser });
      toast.success('奖励已领取');
    },
    onError: (e: unknown) => {
      toast.error(e instanceof Error ? e.message : '领取失败');
    },
  });
}
