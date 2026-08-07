import { apiFetch } from './client';
import type { ChallengeDto } from './types';

export function getChallenges(): Promise<ChallengeDto[]> {
  return apiFetch<ChallengeDto[]>('/api/challenge', {}, { auth: false });
}

export function getChallenge(id: string): Promise<ChallengeDto> {
  return apiFetch<ChallengeDto>(`/api/challenge/${id}`, {}, { auth: false });
}
