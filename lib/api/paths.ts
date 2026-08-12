import { apiFetch } from './client';
import type { LearningPathDto, LearningPathDetailDto } from './types';

// 默认带 token：详情端点需识别当前用户才能实时算解题进度。
export function getLearningPaths(): Promise<LearningPathDto[]> {
  return apiFetch<LearningPathDto[]>('/api/learningpath');
}

export function getLearningPathDetail(id: string): Promise<LearningPathDetailDto> {
  return apiFetch<LearningPathDetailDto>(`/api/learningpath/${id}`);
}
