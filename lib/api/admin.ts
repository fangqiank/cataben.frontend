import { apiFetch } from './client';
import type {
  AdminChallengeDto,
  ChallengeWriteDto,
  AdminLearningPathDto,
  LearningPathWriteDto,
  AdminQuestDto,
  QuestCreateDto,
  AdminAchievementDto,
  AchievementCreateDto,
  AdminRewardDto,
  RewardCreateDto,
} from './types';

// Admin 内容管理 API。所有端点均需 Admin 角色（后端 [CustomAuthorize(UserRole.Admin)]，
// role claim 由 RoleClaimsTransformation 注入）。非 admin 调用返回 403。
// 默认 auth:true（apiFetch 注入 Clerk Bearer token）。

// ── Challenge（完整 CRUD）──────────────────────────────────────────────────────
export function listChallenges(): Promise<AdminChallengeDto[]> {
  return apiFetch<AdminChallengeDto[]>('/api/admin/challenge');
}

export function getChallenge(id: string): Promise<AdminChallengeDto> {
  return apiFetch<AdminChallengeDto>(`/api/admin/challenge/${id}`);
}

export function createChallenge(body: ChallengeWriteDto): Promise<AdminChallengeDto> {
  return apiFetch<AdminChallengeDto>('/api/admin/challenge', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateChallenge(id: string, body: ChallengeWriteDto): Promise<AdminChallengeDto> {
  return apiFetch<AdminChallengeDto>(`/api/admin/challenge/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function deleteChallenge(id: string): Promise<void> {
  return apiFetch<void>(`/api/admin/challenge/${id}`, { method: 'DELETE' });
}

// ── LearningPath（完整 CRUD）────────────────────────────────────────────────────
// 列表端点不含 challenges（避免 N+1）；编辑表单需用 getLearningPath 取单条（含题目）。
export function listLearningPaths(): Promise<AdminLearningPathDto[]> {
  return apiFetch<AdminLearningPathDto[]>('/api/admin/learning-path');
}

export function getLearningPath(id: string): Promise<AdminLearningPathDto> {
  return apiFetch<AdminLearningPathDto>(`/api/admin/learning-path/${id}`);
}

export function createLearningPath(body: LearningPathWriteDto): Promise<AdminLearningPathDto> {
  return apiFetch<AdminLearningPathDto>('/api/admin/learning-path', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateLearningPath(id: string, body: LearningPathWriteDto): Promise<AdminLearningPathDto> {
  return apiFetch<AdminLearningPathDto>(`/api/admin/learning-path/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function deleteLearningPath(id: string): Promise<void> {
  return apiFetch<void>(`/api/admin/learning-path/${id}`, { method: 'DELETE' });
}

// ── Quest（列表 + 新建 + 开关）──────────────────────────────────────────────────
export function listQuests(): Promise<AdminQuestDto[]> {
  return apiFetch<AdminQuestDto[]>('/api/admin/quest');
}

export function createQuest(body: QuestCreateDto): Promise<AdminQuestDto> {
  return apiFetch<AdminQuestDto>('/api/admin/quest', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function toggleQuestActive(id: string): Promise<AdminQuestDto> {
  return apiFetch<AdminQuestDto>(`/api/admin/quest/${id}/toggle-active`, { method: 'POST' });
}

// ── Achievement（列表 + 新建 + 显隐开关）──────────────────────────────────────
export function listAchievements(): Promise<AdminAchievementDto[]> {
  return apiFetch<AdminAchievementDto[]>('/api/admin/achievement');
}

export function createAchievement(body: AchievementCreateDto): Promise<AdminAchievementDto> {
  return apiFetch<AdminAchievementDto>('/api/admin/achievement', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function toggleAchievementHidden(id: string): Promise<AdminAchievementDto> {
  return apiFetch<AdminAchievementDto>(`/api/admin/achievement/${id}/toggle-hidden`, { method: 'POST' });
}

// ── Reward（列表 + 新建 + 开关）──────────────────────────────────────────────────
export function listRewards(): Promise<AdminRewardDto[]> {
  return apiFetch<AdminRewardDto[]>('/api/admin/reward');
}

export function createReward(body: RewardCreateDto): Promise<AdminRewardDto> {
  return apiFetch<AdminRewardDto>('/api/admin/reward', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function toggleRewardActive(id: string): Promise<AdminRewardDto> {
  return apiFetch<AdminRewardDto>(`/api/admin/reward/${id}/toggle-active`, { method: 'POST' });
}
