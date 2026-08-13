'use client';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSubmission } from '@/lib/api/submission';
import { queryKeys } from '@/lib/queryClient';
import type { SubmissionDetailDto, SubmissionStatus } from '@/lib/api/types';

// 异步评判轮询。提交（POST）返回 202 + pending 提交后，前端用 submissionId 轮询 GET /submission/{id}
// 直到进入终态。与后端 Submission.IsInProgress() 对齐：下列状态仍在评判中，其余均为终态。
const IN_PROGRESS: ReadonlySet<SubmissionStatus> = new Set([
  'Pending', 'Compiling', 'Executing', 'Testing',
]);

const POLL_INTERVAL_MS = 800;
// Core NATS 结果是 at-most-once：若结果丢失，提交行会停在 in-progress，无此兜底会无限轮询。
// 触发软超时后停止轮询并提示用户（提交行仍是事实来源，可到 /activity 复查或重交）。
const SOFT_TIMEOUT_MS = 40_000;

export type SubmissionPollState =
  | { phase: 'idle' }
  | { phase: 'judging' }
  | { phase: 'done'; submission: SubmissionDetailDto }
  | { phase: 'timeout'; submission: SubmissionDetailDto | null }
  | { phase: 'error'; message: string };

export function useSubmissionStatus(submissionId: string | null): SubmissionPollState {
  const [timedOut, setTimedOut] = useState(false);
  const [trackedId, setTrackedId] = useState<string | null>(submissionId);

  // submissionId 变化 → 重置软超时标志。在 render 阶段调整 state（与 codeMap/prevMode 同模式），
  // 避免 effect 内同步 setState（react-hooks/set-state-in-effect）。
  if (submissionId !== trackedId) {
    setTrackedId(submissionId);
    setTimedOut(false);
  }

  // 软超时计时器（外部系统）。回调内 setState 是异步的，不触发 set-state-in-effect。
  useEffect(() => {
    if (!submissionId) return;
    const t = setTimeout(() => setTimedOut(true), SOFT_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [submissionId]);

  const query = useQuery({
    queryKey: queryKeys.submissionStatus(submissionId ?? ''),
    queryFn: () => getSubmission(submissionId as string),
    enabled: !!submissionId && !timedOut,
    refetchInterval: (q) => {
      const d = q.state.data as SubmissionDetailDto | undefined;
      // 终态即停；timedOut 由 enabled=false 兜底停止。
      if (d && !IN_PROGRESS.has(d.status)) return false;
      return POLL_INTERVAL_MS;
    },
    refetchOnWindowFocus: false,
    retry: 1,
  });

  if (!submissionId) return { phase: 'idle' };
  if (timedOut) return { phase: 'timeout', submission: query.data ?? null };
  if (query.isError) {
    const msg = (query.error as Error | undefined)?.message ?? '查询提交状态失败';
    return { phase: 'error', message: msg };
  }
  const data = query.data;
  if (data && !IN_PROGRESS.has(data.status)) return { phase: 'done', submission: data };
  return { phase: 'judging' };
}
