'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAdminQuests, useCreateQuest, useToggleQuestActive } from '@/lib/hooks/useAdmin';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Field } from '@/components/admin/Field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { QuestCadence, QuestCreateDto, QuestMetric } from '@/lib/api/types';

const CADENCE_LABEL: Record<QuestCadence, string> = { Daily: '每日', Weekly: '每周' };
const METRIC_LABEL: Record<QuestMetric, string> = {
  Submissions: '提交数',
  SolvedChallenges: '解题数',
  DistinctDifficulties: '不同难度数',
};

const EMPTY: QuestCreateDto = {
  id: '',
  name: '',
  description: '',
  cadence: 'Daily',
  metric: 'Submissions',
  threshold: 1,
  xpReward: 10,
  gemReward: 5,
  icon: '⭐',
  order: 0,
};

/** 任务管理：列表 + 新建 Dialog + 启用/停用开关（任务创建后不可变）。 */
export default function AdminQuestsPage() {
  const { data, isPending, isError } = useAdminQuests();
  const toggle = useToggleQuestActive();
  const create = useCreateQuest();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<QuestCreateDto>(EMPTY);

  const set = <K extends keyof QuestCreateDto>(key: K, value: QuestCreateDto[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    if (!form.id.trim() || !form.name.trim()) return;
    create.mutate(form, { onSuccess: () => { setOpen(false); setForm(EMPTY); } });
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">任务</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {data?.length ?? 0} 个</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setForm(EMPTY); }}>
          <DialogTrigger asChild>
            <Button><Plus className="size-4" />新建任务</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>新建任务</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="标识 id" htmlFor="qid" required hint="唯一 key，如 daily-solver">
                <Input id="qid" value={form.id} onChange={(e) => set('id', e.target.value)} />
              </Field>
              <Field label="名称" htmlFor="qname" required>
                <Input id="qname" value={form.name} onChange={(e) => set('name', e.target.value)} />
              </Field>
              <Field label="描述" htmlFor="qdesc" required className="sm:col-span-2">
                <Textarea id="qdesc" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
              </Field>
              <Field label="节奏" htmlFor="qcad">
                <Select value={form.cadence} onValueChange={(v) => set('cadence', v as QuestCadence)}>
                  <SelectTrigger id="qcad" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Daily">每日</SelectItem>
                    <SelectItem value="Weekly">每周</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="指标" htmlFor="qmet">
                <Select value={form.metric} onValueChange={(v) => set('metric', v as QuestMetric)}>
                  <SelectTrigger id="qmet" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Submissions">提交数</SelectItem>
                    <SelectItem value="SolvedChallenges">解题数</SelectItem>
                    <SelectItem value="DistinctDifficulties">不同难度数</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="阈值" htmlFor="qthr">
                <Input id="qthr" type="number" min={1} value={form.threshold} onChange={(e) => set('threshold', Number(e.target.value))} />
              </Field>
              <Field label="图标" htmlFor="qicon">
                <Input id="qicon" value={form.icon} onChange={(e) => set('icon', e.target.value)} />
              </Field>
              <Field label="经验奖励" htmlFor="qxp">
                <Input id="qxp" type="number" min={0} value={form.xpReward} onChange={(e) => set('xpReward', Number(e.target.value))} />
              </Field>
              <Field label="宝石奖励" htmlFor="qgem">
                <Input id="qgem" type="number" min={0} value={form.gemReward} onChange={(e) => set('gemReward', Number(e.target.value))} />
              </Field>
              <Field label="排序号" htmlFor="qord">
                <Input id="qord" type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} />
              </Field>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
              <Button type="button" disabled={create.isPending} onClick={submit}>
                {create.isPending ? '创建中…' : '创建'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border border-border bg-card">
        {isPending ? (
          <div className="space-y-2 p-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
        ) : isError ? (
          <p className="p-6 text-sm text-muted-foreground">加载失败，请稍后重试。</p>
        ) : (data?.length ?? 0) === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">暂无任务。</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>名称</TableHead>
                <TableHead>节奏</TableHead>
                <TableHead>指标</TableHead>
                <TableHead>阈值</TableHead>
                <TableHead>奖励</TableHead>
                <TableHead>启用</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data!.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-medium text-foreground">
                    {q.icon ? <span className="mr-1.5">{q.icon}</span> : null}
                    {q.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{CADENCE_LABEL[q.cadence] ?? q.cadence}</TableCell>
                  <TableCell className="text-muted-foreground">{METRIC_LABEL[q.metric] ?? q.metric}</TableCell>
                  <TableCell className="text-muted-foreground">{q.threshold}</TableCell>
                  <TableCell className="text-muted-foreground">{q.xpReward} XP / {q.gemReward} 💎</TableCell>
                  <TableCell>
                    <Switch
                      checked={q.isActive}
                      disabled={toggle.isPending}
                      onCheckedChange={() => toggle.mutate(q.id)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </main>
  );
}
