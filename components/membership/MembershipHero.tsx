import { Sparkles } from 'lucide-react';

/** 会员页顶部品牌头图（绿调渐变，与 ProBanner 风格一致）。静态，无后端。 */
export function MembershipHero() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-6 py-14 text-center">
      <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
        <Sparkles className="size-6" />
      </span>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        升级 Cataben 会员，解锁全部潜能
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
        无限挑战、深度分析、AI 解题助手。选择最适合你的方案，让每一次刷题都更高效。
      </p>
    </section>
  );
}
