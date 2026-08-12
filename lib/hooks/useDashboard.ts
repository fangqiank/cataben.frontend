'use client';

import { useQuery } from '@tanstack/react-query';
import { getDailyChallenge } from '@/lib/api/challenges';
import { getMyAchievements, getMyStatistics, getLeaderboard, getMyActivity } from '@/lib/api/user';
import { queryKeys } from '@/lib/queryClient';
import type { LeaderboardPeriod } from '@/lib/api/types';

export function useUserStatistics() {
  return useQuery({ queryKey: queryKeys.userStatistics, queryFn: getMyStatistics });
}

export function useUserAchievements() {
  return useQuery({ queryKey: queryKeys.userAchievements, queryFn: getMyAchievements });
}

export function useLeaderboard(limit = 50, period: LeaderboardPeriod = 'all') {
  return useQuery({ queryKey: queryKeys.leaderboard(limit, period), queryFn: () => getLeaderboard(limit, period) });
}

export function useUserActivity(days = 365) {
  return useQuery({ queryKey: queryKeys.userActivity(days), queryFn: () => getMyActivity(days) });
}

export function useDailyChallenge() {
  return useQuery({ queryKey: queryKeys.dailyChallenge, queryFn: getDailyChallenge });
}
