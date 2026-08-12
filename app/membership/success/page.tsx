import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getPlan } from '@/lib/membership-data';

const METHOD_LABEL: Record<string, string> = {
  wechat: '微信支付',
  alipay: '支付宝',
  paypal: 'PayPal',
  card: '信用卡',
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}

export const metadata = {
  title: '支付成功 - Cataben',
};

/** 假支付成功页（演示）。从 query 读取方案/周期/方式展示订单结果。 */
export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; cycle?: string; method?: string }>;
}) {
  const sp = await searchParams;
  const plan = getPlan(sp.plan);
  const isYearly = sp.cycle === 'yearly';
  const total = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
  const method = METHOD_LABEL[sp.method ?? ''] ?? '在线支付';

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-16">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <CheckCircle2 className="size-16 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">支付成功</h1>
            <p className="mt-1 text-muted-foreground">
              感谢升级！你的 <span className="font-medium text-foreground">{plan.name}</span> 会员已激活。
            </p>
          </div>

          <div className="w-full max-w-sm space-y-2 rounded-lg border border-border bg-muted/30 p-4 text-left text-sm">
            <Row label="方案" value={plan.name} />
            <Row label="计费周期" value={isYearly ? '年付' : '月付'} />
            <Row label="支付方式" value={method} />
            <div className="flex items-center justify-between border-t border-border pt-2">
              <span className="text-muted-foreground">实付金额</span>
              <span className="font-bold text-primary">¥{total}</span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">这是演示页面，并未发生真实交易。</p>

          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/dashboard">返回概览</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/membership">查看会员权益</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
