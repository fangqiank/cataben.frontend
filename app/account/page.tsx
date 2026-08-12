'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UpgradeModal } from '@/components/account/UpgradeModal';

/** Free 档限额小格（值源自 lib/membership-data 的 COMPARISON，保持站内一致，非截图硬编码）。 */
const FREE_LIMITS = [
  { label: '每日提交', value: '20 次' },
  { label: '学习路径', value: '基础 3 条' },
  { label: '深度分析', value: '—' },
] as const;

/**
 * 账户与账单页（对齐截图 031）：当前方案（免费版 + 限额小格）+ 账单（无有效订阅），
 * 两卡按钮均可唤起升级 Pro 弹窗（截图 032）。纯前端静态，无后端。
 */
export default function AccountPage() {
  const [open, setOpen] = useState(false);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      {/* 页头 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">账户与账单</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理你的订阅方案与账单信息。</p>
      </div>

      <div className="space-y-6">
        {/* 当前方案 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              当前方案
            </CardTitle>
            <CardAction>
              <Button size="sm" onClick={() => setOpen(true)}>
                <Sparkles className="size-3.5" />
                升级 Pro
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-foreground">免费版</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {FREE_LIMITS.map((l) => (
                <div
                  key={l.label}
                  className="rounded-lg border border-border bg-muted/30 p-3"
                >
                  <p className="text-xs text-muted-foreground">{l.label}</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{l.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 账单 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              账单
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              你目前没有有效订阅。升级 Pro 解锁全部题库轨道。
            </p>
            <Button variant="outline" className="mt-4" onClick={() => setOpen(true)}>
              查看方案
            </Button>
          </CardContent>
        </Card>
      </div>

      <UpgradeModal open={open} onOpenChange={setOpen} />
    </main>
  );
}
