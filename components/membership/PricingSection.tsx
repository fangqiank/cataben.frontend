'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { PLANS, computePrice, type BillingCycle } from '@/lib/membership-data';

export function PricingSection() {
  const router = useRouter();
  const [cycle, setCycle] = React.useState<BillingCycle>('monthly');

  return (
    <section className="space-y-8">
      <div className="flex justify-center">
        <Tabs value={cycle} onValueChange={(v) => setCycle(v as BillingCycle)}>
          <TabsList>
            <TabsTrigger value="monthly">月付</TabsTrigger>
            <TabsTrigger value="yearly">
              年付
              <span className="ml-1 rounded bg-primary/15 px-1.5 text-xs text-primary">
                省 17%
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const price = computePrice(plan, cycle);
          const isFree = plan.monthlyPrice === 0;
          return (
            <Card
              key={plan.id}
              className={cn(
                'relative flex flex-col',
                plan.highlight && 'border-primary shadow-md ring-1 ring-primary/30 lg:scale-[1.02]',
              )}
            >
              {plan.badge && (
                <Badge
                  className={cn(
                    'absolute -top-3 left-1/2 -translate-x-1/2',
                    !plan.highlight && 'bg-secondary text-secondary-foreground',
                  )}
                >
                  {plan.badge}
                </Badge>
              )}

              <CardHeader className="space-y-1 pt-6">
                <h2 className="text-xl font-bold text-foreground">{plan.name}</h2>
                <p className="text-sm text-muted-foreground">{plan.tagline}</p>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-foreground">{price.display}</span>
                  {price.unit && (
                    <span className="text-sm text-muted-foreground">{price.unit}</span>
                  )}
                </div>
                <div className="mt-1 h-4 text-xs">
                  {price.savingsPct !== undefined ? (
                    <span className="text-primary">
                      相当于每月 ¥{price.monthlyEquivalent}，省 {price.savingsPct}%
                    </span>
                  ) : !isFree ? (
                    <span className="text-muted-foreground">年付更划算</span>
                  ) : (
                    <span className="text-muted-foreground">永久免费</span>
                  )}
                </div>

                <Button
                  className="mt-5 w-full"
                  variant={plan.highlight ? 'default' : 'outline'}
                  disabled={isFree}
                  onClick={() =>
                    router.push(`/membership/checkout?plan=${plan.id}&cycle=${cycle}`)
                  }
                >
                  {plan.cta}
                </Button>

                <ul className="mt-6 space-y-3 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="text-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
