import { MembershipHero } from '@/components/membership/MembershipHero';
import { PricingSection } from '@/components/membership/PricingSection';
import { FeatureComparison } from '@/components/membership/FeatureComparison';
import { FaqSection } from '@/components/membership/FaqSection';
import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: '会员 - Cataben',
  description: '升级 Pro / Pro+ 会员，解锁无限挑战、深度分析与 AI 解题助手。',
};

/** 会员升级页（纯前端静态）：Hero → 价格三档（月/年切换）→ 功能对比表 → FAQ。 */
export default function MembershipPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-16 px-4 py-10">
      <MembershipHero />

      <PricingSection />

      <section className="space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">方案对比</h2>
          <p className="mt-1 text-sm text-muted-foreground">详细对比各方案的功能差异</p>
        </div>
        <Card>
          <CardContent className="p-0 sm:p-2">
            <FeatureComparison />
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">常见问题</h2>
          <p className="mt-1 text-sm text-muted-foreground">关于会员的疑问，这里可能有答案</p>
        </div>
        <div className="mx-auto max-w-3xl">
          <FaqSection />
        </div>
      </section>
    </main>
  );
}
