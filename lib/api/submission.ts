import { apiFetch } from './client';
import type { SubmissionResultDto, SubmissionHistoryItemDto, SubmissionDetailDto } from './types';

export function submitChallenge(challengeId: string, code: string): Promise<SubmissionResultDto> {
  return apiFetch<SubmissionResultDto>(`/api/submission/submit/${challengeId}`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

/** GET /api/submission/{id} — 轮询单次提交的评判结果（异步管线：提交返回 202 后用此查终态）。 */
export function getSubmission(id: string): Promise<SubmissionDetailDto> {
  return apiFetch<SubmissionDetailDto>(`/api/submission/${id}`);
}

/** 当前用户的提交历史（按 SubmittedAt DESC）。/activity 页消费。auth 默认开启（端点 [Authorize]）。 */
export function getSubmissionHistory(page = 1, pageSize = 200): Promise<SubmissionHistoryItemDto[]> {
  return apiFetch<SubmissionHistoryItemDto[]>(
    `/api/submission/history?page=${page}&pageSize=${pageSize}`,
  );
}
