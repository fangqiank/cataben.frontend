'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  useAdminAchievements,
  useCreateAchievement,
  useToggleAchievementHidden,
} from '@/lib/hooks/useAdmin';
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
import type {
  AchievementCategoryName,
  AchievementCreateDto,
  AchievementRarityName,
  AchievementTypeName,
} from '@/lib/api/types';

const CATEGORIES: AchievementCategoryName[] = [
  'General', 'Coding', 'Challenges', 'Learning', 'Community', 'Streak', 'Mastery', 'Speed', 'Quality', 'Special', 'Seasonal', 'Event',
];
const RARITIES: AchievementRarityName[] = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'];
const TYPES: AchievementTypeName[] = ['Count', 'Streak', 'Milestone', 'Speed', 'Perfect', 'Collection', 'Chain', 'Unique'];

const RARITY_LABEL: Record<AchievementRarityName, string> = {
  Common: '普通', Uncommon: '不俗', Rare: '稀有', Epic: '史诗', Legendary: '传说', Mythic: '神话',
};

const EMPTY: AchievementCreateDto = {
  id: '',
  name: '',
  description: '',
  category: 'Coding',
  rarity: 'Common',
  requiredProgress: 1,
  type: 'Count',
  icon: '🏅',
  badgeColor: '#22c55e',
  isHidden: false,
  order: 0,
};

/** 成就管理：列表 + 新建 Dialog + 显示/隐藏开关。Xp/Gem 由 Rarity 派生，列表只读展示。 */
export default function AdminAchievementsPage() {
  const { data, isPending, isError } = useAdminAchievements();
  const toggle = useToggleAchievementHidden();
  const create = useCreateAchievement();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<AchievementCreateDto>(EMPTY);

  const set = <K extends keyof AchievementCreateDto>(key: K, value: AchievementCreateDto[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    if (!form.id.trim() || !form.name.trim()) return;
    create.mutate(form, { onSuccess: () => { setOpen(false); setForm(EMPTY); } });
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">成就</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {data?.length ?? 0} 个</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setForm(EMPTY); }}>
          <DialogTrigger asChild>
            <Button><Plus className="size-4" />新建成就</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>新建成就</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="标识 id" htmlFor="aid" required hint="唯一 key，如 first-solve">
                <Input id="aid" value={form.id} onChange={(e) => set('id', e.target.value)} />
              </Field>
              <Field label="名称" htmlFor="aname" required>
                <Input id="aname" value={form.name} onChange={(e) => set('name', e.target.value)} />
              </Field>
              <Field label="描述" htmlFor="adesc" required className="sm:col-span-2">
                <Textarea id="adesc" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
              </Field>
              <Field label="分类" htmlFor="acat">
                <Select value={form.category} onValueChange={(v) => set('category', v as AchievementCategoryName)}>
                  <SelectTrigger id="acat" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="稀有度" htmlFor="arar" hint="决定派生的经验/宝石奖励">
                <Select value={form.rarity} onValueChange={(v) => set('rarity', v as AchievementRarityName)}>
                  <SelectTrigger id="arar" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {RARITIES.map((r) => <SelectItem key={r} value={r}>{RARITY_LABEL[r]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="类型" htmlFor="atype">
                <Select value={form.type} onValueChange={(v) => set('type', v as AchievementTypeName)}>
                  <SelectTrigger id="atype" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="进度要求" htmlFor="aprog">
                <Input id="aprog" type="number" min={1} value={form.requiredProgress} onChange={(e) => set('requiredProgress', Number(e.target.value))} />
              </Field>
              <Field label="图标" htmlFor="aicon">
                <Input id="aicon" value={form.icon} onChange={(e) => set('icon', e.target.value)} />
              </Field>
              <Field label="徽章颜色" htmlFor="acolor">
                <Input id="acolor" value={form.badgeColor} onChange={(e) => set('badgeColor', e.target.value)} placeholder="#22c55e" />
              </Field>
              <Field label="排序号" htmlFor="aord">
                <Input id="aord" type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} />
              </Field>
              <Field label="默认隐藏" htmlFor="ahid" className="sm:col-span-2">
                <div className="flex items-center gap-2 pt-1">
                  <Switch id="ahid" checked={form.isHidden} onCheckedChange={(v) => set('isHidden', v)} />
                </div>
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
          <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
        ) : isError ? (
          <p className="p-6 text-sm text-muted-foreground">加载失败，请稍后重试。</p>
        ) : (data?.length ?? 0) === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">暂无成就。</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>名称</TableHead>
                <TableHead>稀有度</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>进度</TableHead>
                <TableHead>奖励</TableHead>
                <TableHead>显示</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data!.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium text-foreground">
                    {a.icon ? <span className="mr-1.5">{a.icon}</span> : null}
                    {a.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{RARITY_LABEL[a.rarity] ?? a.rarity}</TableCell>
                  <TableCell className="text-muted-foreground">{a.type}</TableCell>
                  <TableCell className="text-muted-foreground">{a.requiredProgress}</TableCell>
                  <TableCell className="text-muted-foreground">{a.xpReward} XP / {a.gemReward} 💎</TableCell>
                  <TableCell>
                    <Switch
                      checked={!a.isHidden}
                      disabled={toggle.isPending}
                      onCheckedChange={() => toggle.mutate(a.id)}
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
