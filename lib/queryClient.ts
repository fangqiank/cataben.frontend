import { QueryClient } from '@tanstack/react-query';
import type { LeaderboardPeriod } from '@/lib/api/types';

export const queryKeys = {
  challenges: ['challenges'] as const,
  challenge: (id: string) => ['challenge', id] as const,
  currentUser: ['currentUser'] as const,
  userStatistics: ['userStatistics'] as const,
  userAchievements: ['userAchievements'] as const,
  leaderboard: (limit = 50, period: LeaderboardPeriod = 'all') => ['leaderboard', limit, period] as const,
  activeQuests: ['activeQuests'] as const,
  dailyChallenge: ['dailyChallenge'] as const,
  userActivity: (days = 365) => ['userActivity', days] as const,
  submissionHistory: (page = 1, pageSize = 200) => ['submissionHistory', page, pageSize] as const,
  submissionStatus: (id: string) => ['submissionStatus', id] as const,
  learningPaths: ['learningPaths'] as const,
  learningPathDetail: (id: string) => ['learningPathDetail', id] as const,
  achievementWall: ['achievementWall'] as const,
  pathBadges: ['pathBadges'] as const,
  rewardStore: ['rewardStore'] as const,
  // Admin catalog lists (5 entities). Single-item admin detail isn't cached separately — the list
  // carries full fidelity and the edit form reads from the list row.
  adminChallenges: ['admin', 'challenges'] as const,
  adminLearningPaths: ['admin', 'learningPaths'] as const,
  adminQuests: ['admin', 'quests'] as const,
  adminAchievements: ['admin', 'achievements'] as const,
  adminRewards: ['admin', 'rewards'] as const,
};

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
    },
  });
}
