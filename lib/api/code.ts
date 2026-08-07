import { apiFetch } from './client';
import type { ChallengeType, ExecutionResultDto } from './types';

export interface ExecuteCodeRequest {
  code: string;
  challengeId?: string;
  type?: ChallengeType;
}

export function executeCode(req: ExecuteCodeRequest): Promise<ExecutionResultDto> {
  return apiFetch<ExecutionResultDto>('/api/code/execute', {
    method: 'POST',
    body: JSON.stringify(req),
  });
}
