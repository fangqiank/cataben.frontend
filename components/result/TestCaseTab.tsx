import type { TestCaseDto } from '@/lib/api/types';

export function TestCaseTab({ cases }: { cases: TestCaseDto[] }) {
  if (!cases.length) return <p className="p-3 text-muted text-sm">无公共测试用例。</p>;
  return (
    <div className="p-3 space-y-3 text-sm">
      {cases.map((tc, i) => (
        <div key={i} className="space-y-1">
          <div className="font-medium">{tc.name}</div>
          <pre className="bg-canvas rounded p-2 text-xs"><b>输入:</b> {tc.input}</pre>
          <pre className="bg-canvas rounded p-2 text-xs"><b>预期:</b> {tc.expectedOutput}</pre>
        </div>
      ))}
    </div>
  );
}
