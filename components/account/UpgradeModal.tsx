'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { computePrice, getPlan, type BillingCycle } from '@/lib/membership-data';

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CYCLES: { id: BillingCycle; label: string }[] = [
  { id: 'monthly', label: '月付' },
  { id: 'yearly', label: '年付' },
];

/**
 * 升级 Pro 弹窗（对齐截图 032 的结构：月/年切换 + Pro 卡 + 特性清单 + CTA + 免责声明）。
 * 价格与特性复用 lib/membership-data 的 Pro 档（¥，中文化），不照抄截图的 USD/英文文案。
 * 静态展示——CTA 跳 /membership（与既有会员系统一致，购买功能本身仍是「即将上线」）。
 */
export function UpgradeModal({ open, onOpenChange }: UpgradeModalProps) {
  const [cycle, setCycle] = useState<BillingCycle>('yearly');
  const pro = getPlan('pro');
  const price = computePrice(pro, cycle);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">升级 {pro.name}</DialogTitle>
          <DialogDescription>解锁全部题库轨道、深度分析与无限提交。</DialogDescription>
        </DialogHeader>

        {/* 月付 / 年付 切换 */}
        <div className="inline-flex w-full rounded-lg border border-border p-1 text-sm">
          {CYCLES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCycle(c.id)}
              className={cn(
                'flex-1 rounded-md px-4 py-1.5 font-medium transition-colors',
                cycle === c.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Pro 卡 */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold text-foreground">{pro.name}</h3>
            <div className="text-right">
              <span className="text-2xl font-bold text-foreground">{price.display}</span>
              <span className="text-sm text-muted-foreground">{price.unit}</span>
            </div>
          </div>
          {price.monthlyEquivalent ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              折合每月 ¥{price.monthlyEquivalent}
              {price.savingsPct ? ` · 省 ${price.savingsPct}%` : ''}
            </p>
          ) : null}

          <ul className="mt-3 space-y-1.5">
            {pro.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <Button asChild size="lg" className="w-full">
          <Link href="/membership" onClick={() => onOpenChange(false)}>
            {pro.cta}
          </Link>
        </Button>

        <div className="space-y-1 text-center text-xs text-muted-foreground">
          <p>价格以人民币结算，税费将在结账时计算。</p>
          <p>14 天满意保证，随时取消。</p>
          <Link
            href="/membership"
            onClick={() => onOpenChange(false)}
            className="underline underline-offset-2 hover:text-foreground"
          >
            对比所有方案（含 Pro+）
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
