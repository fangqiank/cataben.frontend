'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Lightbulb } from 'lucide-react';
import { useChallenge } from '@/lib/hooks/useChallenge';
import { useExecuteCode } from '@/lib/hooks/useExecuteCode';
import { useSubmitChallenge } from '@/lib/hooks/useSubmitChallenge';
import { useSubmissionStatus } from '@/lib/hooks/useSubmissionStatus';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { useRevealSolution } from '@/lib/hooks/useRevealSolution';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ProblemListPanel } from '@/components/challenge/ProblemListPanel';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { RunSubmitBar } from '@/components/editor/RunSubmitBar';
import { ResultPanel } from '@/components/result/ResultPanel';
import { DifficultyBadge } from '@/components/challenge/DifficultyBadge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { ApiError } from '@/lib/api/client';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import type { ExecutionResultDto, SubmissionResultDto } from '@/lib/api/types';

type Mode = 'run' | 'submit' | null;

export default function ChallengePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { data: challenge, isLoading, isError } = useChallenge(id);
  const exec = useExecuteCode();
  const submit = useSubmitChallenge();
  const { data: me } = useCurrentUser();
  const reveal = useRevealSolution();
  const qc = useQueryClient();
  const revealsRemaining = me?.revealsRemaining;

  // 三栏布局下「切题」是主操作：用 codeMap 按题保留草稿，避免切题清空。
  // 渲染期播种（无 effect）：每题首次加载即存入 initialCode。
  // 见 https://react.dev/learn/you-might-not-need-an-effect
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const cid = challenge?.id;
  if (cid && !(cid in codeMap) && challenge.initialCode !== undefined) {
    setCodeMap((prev) => ({ ...prev, [cid]: challenge.initialCode }));
  }
  const code = id in codeMap ? codeMap[id] : (challenge?.initialCode ?? '');
  const setCode = (next: string) => setCodeMap((prev) => ({ ...prev, [id]: next }));

  const [mode, setMode] = useState<Mode>(null);
  const [runResult, setRunResult] = useState<ExecutionResultDto | null>(null);
  // 当前正在异步评判的提交 id（POST 返回 202 后写入）；null 表示空闲。轮询见 useSubmissionStatus。
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [revealOpen, setRevealOpen] = useState(false);
  // 揭晓状态按题保留（与 codeMap 同理），切题不丢失；左栏列表据此显示「已揭晓」tag。
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const revealed = !!revealedMap[id];

  // 异步评判：POST /submission/submit 返回 202（pending），再用 submissionId 轮询 GET /submission/{id}
  // 直到终态。终态结果直接从 poll 派生（不入额外 state），XP/已解题/统计等到此时才刷新。
  const poll = useSubmissionStatus(pendingId);
  const judging = pendingId !== null && poll.phase === 'judging';
  const submitView: SubmissionResultDto | null =
    pendingId !== null && poll.phase === 'done'
      ? {
          submissionId: poll.submission.id,
          status: poll.submission.status,
          isSuccessful: poll.submission.isSuccessful,
          score: poll.submission.score,
          totalScore: poll.submission.totalScore,
          scorePercentage: poll.submission.scorePercentage,
          executionTimeMs: poll.submission.executionTimeMs,
          memoryUsedKB: poll.submission.memoryUsedBytes / 1024,
          testResults: poll.submission.testResults,
          errorMessage: poll.submission.errorMessage,
          completedAt: poll.submission.completedAt,
        }
      : null;
  const pollError =
    pendingId === null
      ? null
      : poll.phase === 'timeout'
        ? '评判超时，请稍后到「活动记录」查看结果，或重新提交。'
        : poll.phase === 'error'
          ? poll.message
          : null;

  // 评判完成时刷新受影响的查询。用 ref 去重，避免停在 done 态时每帧重复刷新（effect 内不调用组件
  // setState，仅 QueryClient.invalidateQueries —— 不触发 react-hooks/set-state-in-effect）。
  const invalidatedFor = useRef<string | null>(null);
  useEffect(() => {
    if (poll.phase !== 'done') return;
    const sid = poll.submission.id;
    if (invalidatedFor.current === sid) return;
    invalidatedFor.current = sid;
    qc.invalidateQueries({ queryKey: queryKeys.challenges });
    qc.invalidateQueries({ queryKey: queryKeys.challenge(id) });
    qc.invalidateQueries({ queryKey: queryKeys.currentUser });
    qc.invalidateQueries({ queryKey: queryKeys.userStatistics });
    qc.invalidateQueries({ queryKey: queryKeys.submissionHistory() });
  }, [poll, qc, id]);

  // 本地通过态：后端匿名拉取，isSolved 默认 false；
  // 同时把最近一次成功提交反映到前端（spec §1.5）。
  const solved = challenge?.isSolved || submitView?.isSuccessful === true;

  const handleErr = (e: unknown) => {
    if (e instanceof ApiError) {
      if (e.status === 429) return '操作过于频繁，请稍后再试（执行类每 30s 10 次）。';
      return e.message;
    }
    return '发生未知错误。';
  };

  const onRun = async () => {
    setMode('run'); setErrMsg(null); setRunResult(null);
    try {
      const r = await exec.mutateAsync({ code, challengeId: id, type: challenge?.type });
      setRunResult(r);
    } catch (e) { setErrMsg(handleErr(e)); }
  };

  const onSubmit = async () => {
    setMode('submit'); setErrMsg(null); setPendingId(null);
    try {
      const r = await submit.mutateAsync({ challengeId: id, code });
      // 异步管线：r 是 pending 提交（尚未评判）。记下 id 启动轮询，终态由 useSubmissionStatus 回填。
      setPendingId(r.submissionId);
    } catch (e) { setErrMsg(handleErr(e)); }
  };

  const onRevealConfirm = async () => {
    setRevealOpen(false);
    setErrMsg(null);
    try {
      const r = await reveal.mutateAsync(id);
      setCode(r.solutionCode);
      setRevealedMap((prev) => ({ ...prev, [id]: true }));
    } catch (e) { setErrMsg(handleErr(e)); }
  };

  const onReset = () => {
    if (!challenge) return;
    setCode(challenge.initialCode);
    setRevealedMap((prev) => ({ ...prev, [id]: false }));
    setRunResult(null);
    setPendingId(null);
    setErrMsg(null);
    setMode(null);
  };

  // 注意：不再整页 early-return loading/error——左栏列表须常驻，
  // 仅在中间/右栏按 challenge 是否就绪显示骨架或错误。
  return (
    <main className="flex flex-1 min-h-0">
      <ResizablePanelGroup direction="horizontal">
        {/* 左：题目列表（原 /problems 列表页内联） */}
        <ResizablePanel defaultSize={20} minSize={14} className="bg-card">
          <ProblemListPanel currentId={id} revealedIds={revealedMap} />
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* 中：题目描述（可滚动） */}
        <ResizablePanel defaultSize={38} minSize={24} className="bg-card">
          <ScrollArea className="h-full">
            {isLoading ? (
              <div className="p-5 text-sm text-muted-foreground">加载中…</div>
            ) : isError || !challenge ? (
              <div className="p-5 text-sm text-danger">题目不存在。</div>
            ) : (
              <div className="p-5">
                <div className="mb-3 flex items-center gap-2">
                  <h1 className="text-lg font-semibold text-foreground">{challenge.title}</h1>
                  <DifficultyBadge difficulty={challenge.difficulty} />
                </div>
                <div className="mb-4 text-xs text-muted-foreground">
                  +{challenge.xpReward} XP · +{challenge.gemReward} 💎 · {challenge.category} · {challenge.timeLimitSeconds}s / {challenge.memoryLimitMb}MB
                </div>
                <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {challenge.description}
                </div>
                {challenge.hints && challenge.hints.length > 0 ? (
                  <div className="mt-6 border-t border-border pt-4">
                    <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <Lightbulb className="size-4 text-warning" />
                      提示
                    </h2>
                    <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
                      {challenge.hints.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}
              </div>
            )}
          </ScrollArea>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* 右：编辑器 + 操作栏 + 控制台 */}
        <ResizablePanel defaultSize={42} minSize={30}>
          <div className="flex h-full flex-col">
            <div className="min-h-0 flex-1">
              {challenge ? (
                <CodeEditor value={code} onChange={setCode} height="100%" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  加载中…
                </div>
              )}
            </div>
            <RunSubmitBar
              onRun={onRun}
              onSubmit={onSubmit}
              onReset={onReset}
              onReveal={() => setRevealOpen(true)}
              isRunning={exec.isPending}
              isSubmitting={submit.isPending || judging}
              isRevealing={reveal.isPending}
              isSolved={solved}
              disabled={!challenge}
              revealsRemaining={revealsRemaining}
            />
            {revealed ? (
              <div className="shrink-0 border-t border-warning/30 bg-warning/10 px-4 py-3">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <Lightbulb className="size-4 text-warning" />
                  答案已揭晓
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  参考答案已载入编辑器。阅读后点「运行」查看它通过，或点「重置」重新自己尝试。
                </p>
              </div>
            ) : null}
            <div className="h-72 shrink-0">
              <ResultPanel
                testCases={challenge?.testCases ?? []}
                mode={mode}
                run={runResult}
                submit={submitView}
                error={errMsg ?? pollError}
                judging={judging}
              />
            </div>
            <AlertDialog open={revealOpen} onOpenChange={setRevealOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>放弃并查看答案？</AlertDialogTitle>
                  <AlertDialogDescription>
                    这会用正确答案替换你的代码。在放弃前，建议先运行代码或查看失败的测试用例。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>继续尝试</AlertDialogCancel>
                  <AlertDialogAction onClick={onRevealConfirm}>是的，查看答案</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </main>
  );
}
