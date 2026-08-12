import { apiFetch } from './client';
import type { SubmissionResultDto, SubmissionHistoryItemDto } from './types';

export function submitChallenge(challengeId: string, code: string): Promise<SubmissionResultDto> {
  return apiFetch<SubmissionResultDto>(`/api/submission/submit/${challengeId}`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

/** 当前用户的提交历史（按 SubmittedAt DESC）。/activity 页消费。auth 默认开启（端点 [Authorize]）。 */
export function getSubmissionHistory(page = 1, pageSize = 200): Promise<SubmissionHistoryItemDto[]> {
  return apiFetch<SubmissionHistoryItemDto[]>(
    `/api/submission/history?page=${page}&pageSize=${pageSize}`,
  );
}
