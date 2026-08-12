import Link from 'next/link';
import { CheckoutForm } from '@/components/membership/CheckoutForm';
import { OrderSummary } from '@/components/membership/OrderSummary';
import { getPlan, type BillingCycle } from '@/lib/membership-data';

export const metadata = {
  title: '结账 - Cataben',
  description: '完成会员升级支付。',
};

/** 结账页（纯前端静态）。从 query 读取所选档位与计费周期。 */
export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; cycle?: string }>;
}) {
  const sp = await searchParams;
  const plan = getPlan(sp.plan);
  const cycle: BillingCycle = sp.cycle === 'yearly' ? 'yearly' : 'monthly';

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">结账</h1>
        <Link href="/membership" className="text-sm text-primary hover:underline">
          ← 返回方案选择
        </Link>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CheckoutForm plan={plan.id} cycle={cycle} />
        </div>
        <div className="lg:col-span-1">
          <OrderSummary plan={plan} cycle={cycle} />
        </div>
      </div>
    </main>
  );
}
