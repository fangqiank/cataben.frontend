import { Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { computePrice, type BillingCycle, type Plan } from '@/lib/membership-data';

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={accent ? 'font-medium text-primary' : 'text-foreground'}>{value}</span>
    </div>
  );
}

/** 结账页右侧订单摘要：档位 + 权益 + 小计/优惠/总额。 */
export function OrderSummary({ plan, cycle }: { plan: Plan; cycle: BillingCycle }) {
  const isYearly = cycle === 'yearly';
  const subtotal = plan.monthlyPrice * (isYearly ? 12 : 1);
  const discount = isYearly ? subtotal - plan.yearlyPrice : 0;
  const total = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
  const price = computePrice(plan, cycle);

  return (
    <Card className="lg:sticky lg:top-20">
      <CardHeader>
        <CardTitle>订单摘要</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-foreground">{plan.name}</p>
            <p className="text-xs text-muted-foreground">{isYearly ? '年付方案' : '月付方案'}</p>
          </div>
          <Badge variant="secondary">{isYearly ? '年付' : '月付'}</Badge>
        </div>

        <Separator />

        <ul className="space-y-2.5 text-sm">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="text-foreground">{f}</span>
            </li>
          ))}
        </ul>

        <Separator />

        <div className="space-y-2 text-sm">
          <Row label="小计" value={`¥${subtotal}`} />
          {isYearly && discount > 0 && <Row label="年付优惠" value={`-¥${discount}`} accent />}
          <div className="flex items-center justify-between border-t border-border pt-2 text-base font-bold">
            <span className="text-foreground">应付总额</span>
            <span className="text-primary">¥{total}</span>
          </div>
          {isYearly && price.monthlyEquivalent && (
            <p className="text-xs text-muted-foreground">相当于每月 ¥{price.monthlyEquivalent}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
