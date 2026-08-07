import { apiFetch } from './client';
import type { SubmissionResultDto } from './types';

export function submitChallenge(challengeId: string, code: string): Promise<SubmissionResultDto> {
  return apiFetch<SubmissionResultDto>(`/api/submission/submit/${challengeId}`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}
