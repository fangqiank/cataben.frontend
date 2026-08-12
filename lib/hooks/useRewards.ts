'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { equipReward, getRewardStore, redeemReward } from '@/lib/api/rewards';
import { queryKeys } from '@/lib/queryClient';

export function useRewardStore() {
  return useQuery({ queryKey: queryKeys.rewardStore, queryFn: getRewardStore });
}

export function useRedeemReward() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (rewardId: string) => redeemReward(rewardId),
    onSuccess: () => {
      // 兑换后商店状态与用户宝石余额都变了，两者都要刷新（宝石变化驱动顶栏 chips 重算）。
      qc.invalidateQueries({ queryKey: queryKeys.rewardStore });
      qc.invalidateQueries({ queryKey: queryKeys.currentUser });
      toast.success('兑换成功');
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : '兑换失败'),
  });
}

export function useEquipReward() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (rewardId: string) => equipReward(rewardId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.rewardStore }),
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : '装备失败'),
  });
}
