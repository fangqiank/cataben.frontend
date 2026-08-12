'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAdminRewards, useCreateReward, useToggleRewardActive } from '@/lib/hooks/useAdmin';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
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
import type { RewardCategory, RewardCreateDto } from '@/lib/api/types';

const CATEGORY_LABEL: Record<RewardCategory, string> = { Title: '称号', Theme: '主题', StreakFreeze: '连续保护' };

const EMPTY: RewardCreateDto = {
  key: '',
  name: '',
  description: '',
  category: 'Title',
  cost: 50,
  isProOnly: false,
  icon: '🎁',
  order: 0,
  isDefault: false,
};

/** 奖励管理：列表 + 新建 Dialog + 启用/停用开关（奖励创建后不可变）。 */
export default function AdminRewardsPage() {
  const { data, isPending, isError } = useAdminRewards();
  const toggle = useToggleRewardActive();
  const create = useCreateReward();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<RewardCreateDto>(EMPTY);

  const set = <K extends keyof RewardCreateDto>(key: K, value: RewardCreateDto[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    if (!form.key.trim() || !form.name.trim()) return;
    create.mutate(form, { onSuccess: () => { setOpen(false); setForm(EMPTY); } });
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">奖励</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {data?.length ?? 0} 个</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setForm(EMPTY); }}>
          <DialogTrigger asChild>
            <Button><Plus className="size-4" />新建奖励</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>新建奖励</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="标识 key" htmlFor="rkey" required hint="唯一 key，如 title-master">
                <Input id="rkey" value={form.key} onChange={(e) => set('key', e.target.value)} />
              </Field>
              <Field label="名称" htmlFor="rname" required>
                <Input id="rname" value={form.name} onChange={(e) => set('name', e.target.value)} />
              </Field>
              <Field label="描述" htmlFor="rdesc" required className="sm:col-span-2">
                <Textarea id="rdesc" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
              </Field>
              <Field label="分类" htmlFor="rcat">
                <Select value={form.category} onValueChange={(v) => set('category', v as RewardCategory)}>
                  <SelectTrigger id="rcat" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Title">称号</SelectItem>
                    <SelectItem value="Theme">主题</SelectItem>
                    <SelectItem value="StreakFreeze">连续保护</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="价格（宝石）" htmlFor="rcost">
                <Input id="rcost" type="number" min={0} value={form.cost} onChange={(e) => set('cost', Number(e.target.value))} />
              </Field>
              <Field label="图标" htmlFor="ricon">
                <Input id="ricon" value={form.icon} onChange={(e) => set('icon', e.target.value)} />
              </Field>
              <Field label="排序号" htmlFor="rord">
                <Input id="rord" type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} />
              </Field>
              <div className="flex items-center gap-6 pt-6 sm:col-span-2">
                <Label className="flex items-center gap-2 text-sm text-foreground">
                  <Switch checked={form.isProOnly} onCheckedChange={(v) => set('isProOnly', v)} />
                  仅 Pro 会员
                </Label>
                <Label className="flex items-center gap-2 text-sm text-foreground">
                  <Switch checked={form.isDefault} onCheckedChange={(v) => set('isDefault', v)} />
                  默认项（新用户自动发放）
                </Label>
              </div>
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
          <p className="p-6 text-sm text-muted-foreground">暂无奖励。</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>名称</TableHead>
                <TableHead>key</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>价格</TableHead>
                <TableHead>Pro</TableHead>
                <TableHead>启用</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data!.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-foreground">
                    {r.icon ? <span className="mr-1.5">{r.icon}</span> : null}
                    {r.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{r.key}</TableCell>
                  <TableCell className="text-muted-foreground">{CATEGORY_LABEL[r.category] ?? r.category}</TableCell>
                  <TableCell className="text-muted-foreground">{r.cost} 💎</TableCell>
                  <TableCell className="text-muted-foreground">{r.isProOnly ? '是' : '否'}</TableCell>
                  <TableCell>
                    <Switch
                      checked={r.isActive}
                      disabled={toggle.isPending}
                      onCheckedChange={() => toggle.mutate(r.id)}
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
