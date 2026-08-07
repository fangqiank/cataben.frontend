'use client';

import { useState } from 'react';
import type { ExecutionResultDto, SubmissionResultDto, TestCaseDto } from '@/lib/api/types';
import { TestCaseTab } from './TestCaseTab';
import { RunResultTab } from './RunResultTab';

interface Props {
  testCases: TestCaseDto[];
  mode: 'run' | 'submit' | null;
  run?: ExecutionResultDto | null;
  submit?: SubmissionResultDto | null;
  error?: string | null;
}

export function ResultPanel({ testCases, mode, run, submit, error }: Props) {
  const [tab, setTab] = useState<'cases' | 'result'>('cases');
  const showResult = mode !== null || !!error;
  return (
    <div className="border-t border-border bg-surface">
      <div className="flex gap-4 px-3 text-sm border-b border-border">
        <button className={`py-2 ${tab === 'cases' ? 'text-brand border-b-2 border-brand' : 'text-muted'}`} onClick={() => setTab('cases')}>测试用例</button>
        <button className={`py-2 ${tab === 'result' ? 'text-brand border-b-2 border-brand' : 'text-muted'}`} onClick={() => setTab('result')}>运行结果</button>
      </div>
      {tab === 'cases' ? <TestCaseTab cases={testCases} /> : <RunResultTab mode={mode} run={run} submit={submit} error={error} />}
      {showResult && tab === 'cases' && (
        <button className="px-3 pb-2 text-xs text-brand" onClick={() => setTab('result')}>查看运行结果 →</button>
      )}
    </div>
  );
}
