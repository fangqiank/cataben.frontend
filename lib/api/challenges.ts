import { apiFetch } from './client';
import type { ChallengeDto, DailyChallengeDto, RevealSolutionResultDto } from './types';

// 这些端点公开可读：未登录时 tokenGetter 返回 null → 不带 Authorization → 后端按匿名返回题库。
// 带上 token 后后端会按当前用户回填 IsSolved（解题状态），故默认 auth=true，让行首 ✓ 能正确显示。
export function getChallenges(): Promise<ChallengeDto[]> {
  return apiFetch<ChallengeDto[]>('/api/challenge');
}

export function getChallenge(id: string): Promise<ChallengeDto> {
  return apiFetch<ChallengeDto>(`/api/challenge/${id}`);
}

export function getDailyChallenge(): Promise<DailyChallengeDto> {
  return apiFetch<DailyChallengeDto>('/api/challenge/daily');
}

/** POST /api/challenge/{id}/reveal — 消耗 1 次全局 reveal，返回参考答案与剩余次数。需登录。 */
export function revealSolution(challengeId: string): Promise<RevealSolutionResultDto> {
  return apiFetch<RevealSolutionResultDto>(`/api/challenge/${challengeId}/reveal`, {
    method: 'POST',
  });
}
