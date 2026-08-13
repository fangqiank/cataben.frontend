import type { ExecutionResultDto, SubmissionResultDto } from '@/lib/api/types';
import { formatMemoryBytes, formatMemoryKb, formatTime, formatScore } from '@/lib/format';
import { Loader2 } from 'lucide-react';

interface Props {
  mode: 'run' | 'submit' | null;
  run?: ExecutionResultDto | null;
  submit?: SubmissionResultDto | null;
  error?: string | null; // surfaced error message (compile/limit/etc.)
  judging?: boolean; // async pipeline: 202 已返回，Worker 仍在评判中
}

export function RunResultTab({ mode, run, submit, error, judging }: Props) {
  if (!mode) return <p className="p-3 text-muted-foreground text-sm">点击「运行」试跑样例，或「提交」进行全量评分。</p>;
  if (error) return <pre className="p-3 text-xs text-danger whitespace-pre-wrap">{error}</pre>;
  if (judging) {
    return (
      <div className="flex items-center gap-2 p-3 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-primary" />
        <span>提交成功，正在评判…通常几秒内完成。</span>
      </div>
    );
  }

  if (mode === 'run' && run) {
    return (
      <div className="p-3 space-y-2 text-sm">
        {run.error ? (
          <pre className="text-xs text-danger whitespace-pre-wrap">{run.error}</pre>
        ) : (
          <div>
            <div className="text-muted-foreground">输出：</div>
            <pre className="bg-canvas rounded p-2 text-xs whitespace-pre-wrap">{run.output ?? '(无输出)'}</pre>
          </div>
        )}
        <div className="text-xs text-muted-foreground">{formatTime(run.executionTimeMs)} · {formatMemoryBytes(run.memoryAllocatedBytes)}</div>
      </div>
    );
  }

  if (mode === 'submit' && submit) {
    const pass = submit.isSuccessful;
    return (
      <div className="p-3 space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <span className={`px-2 py-0.5 rounded font-medium ${pass ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>
            {pass ? '✓ 通过' : '✗ 未通过'}
          </span>
          <span className={pass ? 'text-success' : 'text-danger'}>{formatScore(submit.scorePercentage)}</span>
          <span className="text-xs text-muted-foreground">{submit.score}/{submit.totalScore}</span>
        </div>
        <div className="space-y-1">
          {submit.testResults.map((t, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className={t.passed ? 'text-success' : 'text-danger'}>{t.passed ? '✓' : '✗'}</span>
              <span>{t.name}</span>
              {t.message && <span className="text-muted-foreground">— {t.message}</span>}
              <span className="ml-auto text-muted-foreground">{formatTime(t.executionTimeMs)}</span>
            </div>
          ))}
        </div>
        <div className="text-xs text-muted-foreground">用时 {formatTime(submit.executionTimeMs)} · 内存 {formatMemoryKb(submit.memoryUsedKB)}</div>
        {submit.errorMessage && <pre className="text-xs text-danger whitespace-pre-wrap">{submit.errorMessage}</pre>}
      </div>
    );
  }
  return null;
}
