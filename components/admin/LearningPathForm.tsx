'use client';

import { useState } from 'react';
import { Field, FormSection } from '@/components/admin/Field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAdminChallenges } from '@/lib/hooks/useAdmin';
import type { LearningPathWriteDto } from '@/lib/api/types';

export const EMPTY_LEARNING_PATH: LearningPathWriteDto = {
  name: '',
  description: '',
  level: 'Beginner',
  icon: null,
  coverImage: null,
  xpReward: 50,
  gemReward: 10,
  order: 0,
  isPublished: false,
  challenges: [],
};

/**
 * 学习路径新建/编辑共用表单。基本信息 + 关联题目（勾选 + 顺序号，映射为 PathChallengeInput[]）。
 * 顺序按数字排序；题目全集来自 useAdminChallenges。
 */
export function LearningPathForm({
  initial,
  onSubmit,
  submitting,
  submitLabel,
}: {
  initial: LearningPathWriteDto;
  onSubmit: (body: LearningPathWriteDto) => void;
  submitting: boolean;
  submitLabel: string;
}) {
  const [form, setForm] = useState<LearningPathWriteDto>(initial);
  const { data: allChallenges } = useAdminChallenges();

  // selected: challengeId → 顺序号。初始化自 initial.challenges。
  const [selected, setSelected] = useState<Record<string, number>>(() =>
    Object.fromEntries(initial.challenges.map((c) => [c.id, c.order])),
  );

  const set = <K extends keyof LearningPathWriteDto>(key: K, value: LearningPathWriteDto[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const toggleChallenge = (id: string) =>
    setSelected((s) => {
      if (id in s) {
        const next = { ...s };
        delete next[id];
        return next;
      }
      return { ...s, [id]: Object.keys(s).length + 1 };
    });

  const setOrder = (id: string, order: number) => setSelected((s) => ({ ...s, [id]: order }));

  const valid = form.name.trim().length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        onSubmit({
          ...form,
          challenges: Object.entries(selected).map(([id, order]) => ({ id, order })),
        });
      }}
      className="space-y-6"
    >
      <FormSection title="基本信息">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="名称" htmlFor="name" required className="sm:col-span-2">
            <Input id="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="如：算法入门" />
          </Field>
          <Field label="描述" htmlFor="description" required className="sm:col-span-2">
            <Textarea id="description" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
          </Field>
          <Field label="级别" htmlFor="level" hint="自由字符串，如 Beginner / Intermediate">
            <Input id="level" value={form.level} onChange={(e) => set('level', e.target.value)} />
          </Field>
          <Field label="排序号" htmlFor="order" hint="在列表中的展示顺序，越小越靠前">
            <Input id="order" type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} />
          </Field>
          <Field label="图标（emoji 或标识）" htmlFor="icon">
            <Input id="icon" value={form.icon ?? ''} onChange={(e) => set('icon', e.target.value || null)} placeholder="🚀" />
          </Field>
          <Field label="封面图 URL" htmlFor="cover">
            <Input id="cover" value={form.coverImage ?? ''} onChange={(e) => set('coverImage', e.target.value || null)} placeholder="https://…" />
          </Field>
          <Field label="完成经验奖励" htmlFor="xp">
            <Input id="xp" type="number" min={0} value={form.xpReward} onChange={(e) => set('xpReward', Number(e.target.value))} />
          </Field>
          <Field label="完成宝石奖励" htmlFor="gem">
            <Input id="gem" type="number" min={0} value={form.gemReward} onChange={(e) => set('gemReward', Number(e.target.value))} />
          </Field>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <Switch id="published" checked={form.isPublished} onCheckedChange={(v) => set('isPublished', v)} />
          <Label htmlFor="published" className="text-sm text-foreground">
            发布（关闭则存为草稿，用户不可见）
          </Label>
        </div>
      </FormSection>

      <FormSection title={`关联题目（已选 ${Object.keys(selected).length}）`}>
        <div className="max-h-80 space-y-1 overflow-y-auto rounded-md border border-border p-2">
          {(allChallenges ?? []).length === 0 ? (
            <p className="p-2 text-sm text-muted-foreground">暂无题目可选。</p>
          ) : (
            allChallenges!.map((c) => {
              const checked = c.id in selected;
              return (
                <label
                  key={c.id}
                  className="flex items-center gap-3 rounded px-2 py-1.5 hover:bg-muted/60"
                >
                  <Checkbox checked={checked} onCheckedChange={() => toggleChallenge(c.id)} />
                  <span className="flex-1 truncate text-sm text-foreground">{c.title}</span>
                  {checked && (
                    <Input
                      type="number"
                      value={selected[c.id]}
                      onChange={(e) => setOrder(c.id, Number(e.target.value))}
                      className="h-7 w-16 text-xs"
                      title="顺序"
                    />
                  )}
                </label>
              );
            })
          )}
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
