'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Field, FormSection } from '@/components/admin/Field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { useAdminLearningPaths } from '@/lib/hooks/useAdmin';
import type {
  ChallengeType,
  ChallengeWriteDto,
  Difficulty,
  TestCaseDto,
} from '@/lib/api/types';

const TYPES: { value: ChallengeType; label: string }[] = [
  { value: 'Algorithm', label: '算法' },
  { value: 'Database', label: '数据库' },
  { value: 'Sql', label: 'SQL' },
  { value: 'Architecture', label: '架构' },
  { value: 'Refactoring', label: '重构' },
  { value: 'Security', label: '安全' },
  { value: 'Testing', label: '测试' },
  { value: 'DesignPrinciples', label: '设计原则' },
];

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'Beginner', label: '入门' },
  { value: 'Easy', label: '简单' },
  { value: 'Medium', label: '中等' },
  { value: 'Hard', label: '困难' },
  { value: 'Expert', label: '专家' },
];

export const EMPTY_CHALLENGE: ChallengeWriteDto = {
  title: '',
  description: '',
  type: 'Algorithm',
  difficulty: 'Medium',
  category: '',
  initialCode: '// 在此编写给用户看到的初始代码骨架\n',
  solutionCode: '',
  xpReward: 10,
  gemReward: 5,
  timeLimitSeconds: 10,
  memoryLimitMb: 256,
  isActive: true,
  testCases: [],
  hints: [],
  learningPathId: null,
};

/**
 * 题目新建/编辑共用表单。字段最全：基本信息 + 两个代码编辑器 + 动态测试用例 + 动态提示。
 * 父页提供 initial（编辑时由列表行映射，新建时用 EMPTY_CHALLENGE）与 onSubmit。
 */
export function ChallengeForm({
  initial,
  onSubmit,
  submitting,
  submitLabel,
}: {
  initial: ChallengeWriteDto;
  onSubmit: (body: ChallengeWriteDto) => void;
  submitting: boolean;
  submitLabel: string;
}) {
  const [form, setForm] = useState<ChallengeWriteDto>(initial);
  const { data: paths } = useAdminLearningPaths();

  const set = <K extends keyof ChallengeWriteDto>(key: K, value: ChallengeWriteDto[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const setTestCase = (idx: number, patch: Partial<TestCaseDto>) =>
    set(
      'testCases',
      form.testCases.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    );
  const addTestCase = () =>
    set('testCases', [
      ...form.testCases,
      { name: `用例 ${form.testCases.length + 1}`, input: '', expectedOutput: '', isPublic: true, weight: 1 },
    ]);
  const removeTestCase = (idx: number) => set('testCases', form.testCases.filter((_, i) => i !== idx));

  const setHint = (idx: number, value: string) =>
    set('hints', form.hints.map((h, i) => (i === idx ? value : h)));
  const addHint = () => set('hints', [...form.hints, '']);
  const removeHint = (idx: number) => set('hints', form.hints.filter((_, i) => i !== idx));

  const valid = form.title.trim().length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        onSubmit(form);
      }}
      className="space-y-6"
    >
      <FormSection title="基本信息">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="标题" htmlFor="title" required className="sm:col-span-2">
            <Input
              id="title"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="如：两数之和"
            />
          </Field>
          <Field label="描述" htmlFor="description" required className="sm:col-span-2">
            <Textarea
              id="description"
              rows={6}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="题干、输入输出说明、示例…（支持 Markdown）"
            />
          </Field>
          <Field label="类型" htmlFor="type" required>
            <Select value={form.type} onValueChange={(v) => set('type', v as ChallengeType)}>
              <SelectTrigger id="type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="难度" htmlFor="difficulty" required>
            <Select value={form.difficulty} onValueChange={(v) => set('difficulty', v as Difficulty)}>
              <SelectTrigger id="difficulty" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIFFICULTIES.map((d) => (
                  <SelectItem key={d.value} value={d.value}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="分类" htmlFor="category" required>
            <Input
              id="category"
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              placeholder="如：数组 / 动态规划"
            />
          </Field>
          <Field label="所属学习路径" htmlFor="path" hint="可选；留空则不归属任何路径">
            <Select
              value={form.learningPathId ?? '__none__'}
              onValueChange={(v) => set('learningPathId', v === '__none__' ? null : v)}
            >
              <SelectTrigger id="path" className="w-full">
                <SelectValue placeholder="不归属任何路径" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">不归属任何路径</SelectItem>
                {paths?.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </FormSection>

      <FormSection title="奖励与限制">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="经验奖励" htmlFor="xp">
            <Input
              id="xp"
              type="number"
              min={0}
              value={form.xpReward}
              onChange={(e) => set('xpReward', Number(e.target.value))}
            />
          </Field>
          <Field label="宝石奖励" htmlFor="gem">
            <Input
              id="gem"
              type="number"
              min={0}
              value={form.gemReward}
              onChange={(e) => set('gemReward', Number(e.target.value))}
            />
          </Field>
          <Field label="时限（秒）" htmlFor="time">
            <Input
              id="time"
              type="number"
              min={1}
              value={form.timeLimitSeconds}
              onChange={(e) => set('timeLimitSeconds', Number(e.target.value))}
            />
          </Field>
          <Field label="内存（MB）" htmlFor="mem">
            <Input
              id="mem"
              type="number"
              min={1}
              value={form.memoryLimitMb}
              onChange={(e) => set('memoryLimitMb', Number(e.target.value))}
            />
          </Field>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <Switch id="active" checked={form.isActive} onCheckedChange={(v) => set('isActive', v)} />
          <Label htmlFor="active" className="text-sm text-foreground">
            发布（关闭则存为草稿，用户不可见）
          </Label>
        </div>
      </FormSection>

      <FormSection title="初始代码骨架（用户可见）">
        <CodeEditor value={form.initialCode} onChange={(v) => set('initialCode', v)} height="240px" />
      </FormSection>

      <FormSection title="参考答案（SolutionCode，仅管理员可见）">
        <CodeEditor value={form.solutionCode} onChange={(v) => set('solutionCode', v)} height="300px" />
      </FormSection>

      <FormSection title={`测试用例（${form.testCases.length}）`}>
        <div className="space-y-3">
          {form.testCases.map((tc, idx) => (
            <div key={idx} className="rounded-md border border-border p-3">
              <div className="flex items-center gap-2">
                <Input
                  value={tc.name}
                  onChange={(e) => setTestCase(idx, { name: e.target.value })}
                  className="h-8 flex-1"
                  placeholder="用例名称"
                />
                <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Checkbox
                    checked={tc.isPublic}
                    onCheckedChange={(v) => setTestCase(idx, { isPublic: v === true })}
                  />
                  公开
                </Label>
                <Input
                  type="number"
                  min={0}
                  value={tc.weight}
                  onChange={(e) => setTestCase(idx, { weight: Number(e.target.value) })}
                  className="h-8 w-20"
                  title="权重"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeTestCase(idx)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Textarea
                  rows={2}
                  value={tc.input}
                  onChange={(e) => setTestCase(idx, { input: e.target.value })}
                  placeholder="输入"
                  className="text-xs"
                />
                <Textarea
                  rows={2}
                  value={tc.expectedOutput}
                  onChange={(e) => setTestCase(idx, { expectedOutput: e.target.value })}
                  placeholder="期望输出"
                  className="text-xs"
                />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addTestCase}>
            <Plus className="size-4" /> 添加测试用例
          </Button>
        </div>
      </FormSection>

      <FormSection title={`提示（${form.hints.length}）`}>
        <div className="space-y-2">
          {form.hints.map((h, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <Textarea
                rows={2}
                value={h}
                onChange={(e) => setHint(idx, e.target.value)}
                placeholder={`提示 ${idx + 1}`}
                className="text-sm"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-0.5 h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                onClick={() => removeHint(idx)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addHint}>
            <Plus className="size-4" /> 添加提示
          </Button>
        </div>
      </FormSection>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        <Button type="submit" disabled={!valid || submitting}>
          {submitting ? '保存中…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
