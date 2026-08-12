'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { queryKeys } from '@/lib/queryClient';
import {
  createAchievement,
  createChallenge,
  createLearningPath,
  createQuest,
  createReward,
  deleteChallenge,
  deleteLearningPath,
  getLearningPath,
  listAchievements,
  listChallenges,
  listLearningPaths,
  listQuests,
  listRewards,
  toggleAchievementHidden,
  toggleQuestActive,
  toggleRewardActive,
  updateChallenge,
  updateLearningPath,
} from '@/lib/api/admin';
import type {
  AchievementCreateDto,
  ChallengeWriteDto,
  LearningPathWriteDto,
  QuestCreateDto,
  RewardCreateDto,
} from '@/lib/api/types';

const err = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

// ── 读取 ───────────────────────────────────────────────────────────────────────
export function useAdminChallenges() {
  return useQuery({ queryKey: queryKeys.adminChallenges, queryFn: listChallenges });
}

export function useAdminLearningPaths() {
  return useQuery({ queryKey: queryKeys.adminLearningPaths, queryFn: listLearningPaths });
}

/** 学习路径单条（含关联题目，供编辑表单用）；列表端点省略 challenges 故需单独取。 */
export function useAdminLearningPathDetail(id?: string) {
  return useQuery({
    queryKey: ['admin', 'learning-path', id],
    queryFn: () => getLearningPath(id!),
    enabled: !!id,
  });
}

export function useAdminQuests() {
  return useQuery({ queryKey: queryKeys.adminQuests, queryFn: listQuests });
}

export function useAdminAchievements() {
  return useQuery({ queryKey: queryKeys.adminAchievements, queryFn: listAchievements });
}

export function useAdminRewards() {
  return useQuery({ queryKey: queryKeys.adminRewards, queryFn: listRewards });
}

// ── Challenge 写 ────────────────────────────────────────────────────────────────
export function useCreateChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ChallengeWriteDto) => createChallenge(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminChallenges });
      toast.success('题目已创建');
    },
    onError: (e) => toast.error(err(e, '创建失败')),
  });
}

export function useUpdateChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ChallengeWriteDto }) => updateChallenge(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminChallenges });
      toast.success('题目已更新');
    },
    onError: (e) => toast.error(err(e, '更新失败')),
  });
}

export function useDeleteChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteChallenge(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminChallenges });
      toast.success('题目已删除');
    },
    onError: (e) => toast.error(err(e, '删除失败')),
  });
}

// ── LearningPath 写 ─────────────────────────────────────────────────────────────
export function useCreateLearningPath() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: LearningPathWriteDto) => createLearningPath(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminLearningPaths });
      toast.success('学习路径已创建');
    },
    onError: (e) => toast.error(err(e, '创建失败')),
  });
}

export function useUpdateLearningPath() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: LearningPathWriteDto }) => updateLearningPath(id, body),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.adminLearningPaths });
      qc.removeQueries({ queryKey: ['admin', 'learning-path', id] });
      toast.success('学习路径已更新');
    },
    onError: (e) => toast.error(err(e, '更新失败')),
  });
}

export function useDeleteLearningPath() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteLearningPath(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminLearningPaths });
      qc.removeQueries({ queryKey: ['admin', 'learning-path'] });
      toast.success('学习路径已删除');
    },
    onError: (e) => toast.error(err(e, '删除失败')),
  });
}

// ── Quest 写（新建 + 开关）─────────────────────────────────────────────────────
export function useCreateQuest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: QuestCreateDto) => createQuest(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminQuests });
      toast.success('任务已创建');
    },
    onError: (e) => toast.error(err(e, '创建失败')),
  });
}

export function useToggleQuestActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => toggleQuestActive(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.adminQuests });
      toast.success(data.isActive ? '任务已启用' : '任务已停用');
    },
    onError: (e) => toast.error(err(e, '操作失败')),
  });
}

// ── Achievement 写（新建 + 显隐开关）──────────────────────────────────────────
export function useCreateAchievement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AchievementCreateDto) => createAchievement(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminAchievements });
      toast.success('成就已创建');
    },
    onError: (e) => toast.error(err(e, '创建失败')),
  });
}

export function useToggleAchievementHidden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => toggleAchievementHidden(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.adminAchievements });
      toast.success(data.isHidden ? '已设为隐藏' : '已设为显示');
    },
    onError: (e) => toast.error(err(e, '操作失败')),
  });
}

// ── Reward 写（新建 + 开关）─────────────────────────────────────────────────────
export function useCreateReward() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: RewardCreateDto) => createReward(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminRewards });
      toast.success('奖励已创建');
    },
    onError: (e) => toast.error(err(e, '创建失败')),
  });
}

export function useToggleRewardActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => toggleRewardActive(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.adminRewards });
      toast.success(data.isActive ? '奖励已启用' : '奖励已停用');
    },
    onError: (e) => toast.error(err(e, '操作失败')),
  });
}
