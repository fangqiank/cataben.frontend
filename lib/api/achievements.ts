import { apiFetch } from './client';
import type { AchievementDto, AchievementWallItem, UserAchievementDto } from './types';

/** 所有成就定义（public 端点，无需登录）。 */
export function getAchievements(): Promise<AchievementDto[]> {
  return apiFetch<AchievementDto[]>('/api/achievement', {}, { auth: false });
}

/** 当前用户的成就进度（GET /api/achievement/user，需登录）。 */
export function getUserAchievements(): Promise<UserAchievementDto[]> {
  return apiFetch<UserAchievementDto[]>('/api/achievement/user');
}

/**
 * 合并定义全集与用户进度：未跟踪的成就（新用户）按 progress 0 / 锁定处理，保证成就墙始终
 * 显示全部成就。隐藏成就（IsHidden）不展示。
 */
export function buildAchievementWall(
  definitions: AchievementDto[],
  userProgress: UserAchievementDto[],
): AchievementWallItem[] {
  const byId = new Map(userProgress.map((u) => [u.achievementId, u]));
  return definitions
    .filter((d) => !d.isHidden)
    .map((d) => {
      const u = byId.get(d.id);
      return {
        ...d,
        progress: u?.progress ?? 0,
        isCompleted: u?.isCompleted ?? false,
        unlockedAt: u?.unlockedAt ?? null,
        completedAt: u?.completedAt ?? null,
      };
    });
}
