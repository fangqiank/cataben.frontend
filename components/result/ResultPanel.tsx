'use client';

import { useState } from 'react';
import type { ExecutionResultDto, SubmissionResultDto, TestCaseDto } from '@/lib/api/types';
import { TestCaseTab } from './TestCaseTab';
import { RunResultTab } from './RunResultTab';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Props {
  testCases: TestCaseDto[];
  mode: 'run' | 'submit' | null;
  run?: ExecutionResultDto | null;
  submit?: SubmissionResultDto | null;
  error?: string | null;
  judging?: boolean;
}

export function ResultPanel({ testCases, mode, run, submit, error, judging }: Props) {
  const [tab, setTab] = useState('cases');
  const [prevMode, setPrevMode] = useState<typeof mode>(mode);

  // 运行/提交后（mode 变化）自动切到「运行结果」，对应 leetcode 控制台行为。
  // 渲染期间调整 state（无 effect），见 https://react.dev/learn/you-might-not-need-an-effect
  if (mode !== prevMode) {
    setPrevMode(mode);
    if (mode) setTab('result');
  }

  return (
    <div className="flex h-full flex-col border-t border-border bg-card">
      <Tabs value={tab} onValueChange={setTab} className="flex h-full flex-col gap-0">
        <div className="flex shrink-0 items-center border-b border-border px-2">
          <TabsList variant="line">
            <TabsTrigger value="cases" className="data-[state=active]:after:bg-primary">测试用例</TabsTrigger>
            <TabsTrigger value="result" className="data-[state=active]:after:bg-primary">运行结果</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="cases" className="overflow-auto">
          <TestCaseTab cases={testCases} />
        </TabsContent>
        <TabsContent value="result" className="overflow-auto">
          <RunResultTab mode={mode} run={run} submit={submit} error={error} judging={judging} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
