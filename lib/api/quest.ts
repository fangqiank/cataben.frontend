import { apiFetch } from './client';
import type { UserQuestDto } from './types';

export function getActiveQuests(): Promise<UserQuestDto[]> {
  return apiFetch<UserQuestDto[]>('/api/quest/active');
}

export function claimQuest(userQuestId: string): Promise<UserQuestDto> {
  return apiFetch<UserQuestDto>(`/api/quest/${userQuestId}/claim`, { method: 'POST' });
}
