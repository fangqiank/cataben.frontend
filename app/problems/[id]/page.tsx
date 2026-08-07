'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useChallenge } from '@/lib/hooks/useChallenge';
import { useExecuteCode } from '@/lib/hooks/useExecuteCode';
import { useSubmitChallenge } from '@/lib/hooks/useSubmitChallenge';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { RunSubmitBar } from '@/components/editor/RunSubmitBar';
import { ResultPanel } from '@/components/result/ResultPanel';
import { DifficultyBadge } from '@/components/challenge/DifficultyBadge';
import { ApiError } from '@/lib/api/client';
import type { ExecutionResultDto, SubmissionResultDto } from '@/lib/api/types';

type Mode = 'run' | 'submit' | null;

export default function ChallengePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { data: challenge, isLoading, isError } = useChallenge(id);
  const exec = useExecuteCode();
  const submit = useSubmitChallenge();

  const [code, setCode] = useState('');
  const [mode, setMode] = useState<Mode>(null);
  const [runResult, setRunResult] = useState<ExecutionResultDto | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmissionResultDto | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [seededId, setSeededId] = useState<string | undefined>(undefined);

  // Seed editor once a challenge loads — "adjusting state during render"
  // (no effect) per https://react.dev/learn/you-might-not-need-an-effect.
  const challengeId = challenge?.id;
  if (challengeId !== seededId) {
    setSeededId(challengeId);
    if (challenge?.initialCode && code === '') setCode(challenge.initialCode);
  }

  // Local solved state: backend fetch is anonymous, so isSolved defaults false;
  // also reflect the latest successful submission client-side (spec §1.5).
  const solved = challenge?.isSolved || submitResult?.isSuccessful === true;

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
    setMode('submit'); setErrMsg(null); setSubmitResult(null);
    try {
      const r = await submit.mutateAsync({ challengeId: id, code });
      setSubmitResult(r);
    } catch (e) { setErrMsg(handleErr(e)); }
  };

  if (isLoading) return <main className="flex-1 p-6 text-muted">加载中…</main>;
  if (isError || !challenge) return <main className="flex-1 p-6 text-danger">题目不存在。</main>;

  return (
    <main className="flex-1 flex">
      {/* Left: description */}
      <section className="w-2/5 border-r border-border bg-surface overflow-auto p-4">
        <div className="flex items-center gap-2 mb-2">
          <h1 className="text-lg font-semibold">{challenge.title}</h1>
          <DifficultyBadge difficulty={challenge.difficulty} />
        </div>
        <div className="text-xs text-muted mb-3">
          +{challenge.xpReward} XP · +{challenge.gemReward} 💎 · {challenge.category} · {challenge.timeLimitSeconds}s / {challenge.memoryLimitMb}MB
        </div>
        <pre className="text-sm whitespace-pre-wrap text-foreground">{challenge.description}</pre>
      </section>

      {/* Right: editor + result */}
      <section className="flex-1 flex flex-col">
        <CodeEditor value={code} onChange={setCode} height="46vh" />
        <RunSubmitBar
          onRun={onRun}
          onSubmit={onSubmit}
          isRunning={exec.isPending}
          isSubmitting={submit.isPending}
          isSolved={solved}
          disabled={false}
        />
        <ResultPanel
          testCases={challenge.testCases}
          mode={mode}
          run={runResult}
          submit={submitResult}
          error={errMsg}
        />
      </section>
    </main>
  );
}
