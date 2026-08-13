'use client';
import { useMutation } from '@tanstack/react-query';
import { submitChallenge } from '@/lib/api/submission';

/**
 * 提交挑战代码。异步管线下，POST /submission/submit 返回 202 + 一个 pending 提交（尚未评判）。
 * 真正的 XP/已解题/用户统计刷新必须在评判结束后再做 —— 见 problems/[id]/page.tsx 里
 * useSubmissionStatus 进入 done 时的 invalidate（此处不再在 202 时提前刷新）。
 */
export function useSubmitChallenge() {
  return useMutation({
    mutationFn: ({ challengeId, code }: { challengeId: string; code: string }) =>
      submitChallenge(challengeId, code),
  });
}
