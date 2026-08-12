'use client';

import { useQuery } from '@tanstack/react-query';
import { buildAchievementWall, getAchievements, getUserAchievements } from '@/lib/api/achievements';
import { getLearningPathDetail, getLearningPaths } from '@/lib/api/paths';
import { queryKeys } from '@/lib/queryClient';

/**
 * 成就墙：定义全集（public）+ 当前用户进度合并。未登录 / token 失效时用户进度取空，
 * 墙照常显示（全部锁定）。已登录时显示真实进度与解锁状态。
 */
export function useAchievementWall() {
  return useQuery({
    queryKey: queryKeys.achievementWall,
    queryFn: async () => {
      const definitions = await getAchievements();
      let progress: Awaited<ReturnType<typeof getUserAchievements>> = [];
      try {
        progress = await getUserAchievements();
      } catch {
        // 未登录或 401 → 视为空进度。
      }
      return buildAchievementWall(definitions, progress);
    },
  });
}

export interface PathBadge {
  id: string;
  name: string;
  icon?: string | null;
  level: string;
  totalChallenges: number;
  completedChallenges: number;
  isCompleted: boolean;
}

/**
 * 学习路径徽章：列表（public）+ 各路径 detail 的完成状态。detail 需登录（算当前用户解题进度），
 * 未登录或单条失败 → 该徽章视为未获得。整条路径所有题目完成即「已获得」。
 */
export function usePathBadges() {
  return useQuery({
    queryKey: queryKeys.pathBadges,
    queryFn: async () => {
      const paths = await getLearningPaths();
      const details = await Promise.all(
        paths.map((p) => getLearningPathDetail(p.id).catch(() => null)),
      );
      return paths.map<PathBadge>((p, i) => {
        const d = details[i];
        return {
          id: p.id,
          name: p.name,
          icon: p.icon,
          level: p.level,
          totalChallenges: d?.totalChallenges ?? p.challengeCount,
          completedChallenges: d?.completedChallenges ?? 0,
          isCompleted: d?.isCompleted ?? false,
        };
      });
    },
  });
}
