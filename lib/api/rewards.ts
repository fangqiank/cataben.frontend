import { apiFetch } from './client';
import type { RewardStoreDto } from './types';

/** 获取奖励商店（catalog + 当前用户拥有/装备状态）。 */
export function getRewardStore(): Promise<RewardStoreDto> {
  return apiFetch<RewardStoreDto>('/api/reward');
}

/** 花宝石兑换奖励（已拥有则幂等返回；Pro 项后端拒；宝石不足返回 400）。 */
export function redeemReward(rewardId: string): Promise<RewardStoreDto> {
  return apiFetch<RewardStoreDto>(`/api/reward/${rewardId}/redeem`, { method: 'POST' });
}

/** 装备称号/主题（同分类其它项自动卸下；默认主题无购买行时按需免费发放）。 */
export function equipReward(rewardId: string): Promise<RewardStoreDto> {
  return apiFetch<RewardStoreDto>(`/api/reward/${rewardId}/equip`, { method: 'POST' });
}
