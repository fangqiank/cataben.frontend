/**
 * 会员页静态数据（纯前端，无后端）。
 * 价格 / 特性 / 对比 / FAQ 集中维护，便于后续接入真实会员系统时替换。
 * 配色约束：仅 leetcode.cn 浅色（绿主色），无橙色。
 */

export type BillingCycle = 'monthly' | 'yearly';
export type PlanId = 'free' | 'pro' | 'pro_plus';

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  /** 月付单价（元） */
  monthlyPrice: number;
  /** 年付总价（元） */
  yearlyPrice: number;
  /** 推荐高亮档 */
  highlight?: boolean;
  /** 顶部徽标文案 */
  badge?: string;
  cta: string;
  features: string[];
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: '免费版',
    tagline: '入门刷题，开启编程之旅',
    monthlyPrice: 0,
    yearlyPrice: 0,
    cta: '当前方案',
    features: [
      '基础题库访问',
      '每日挑战',
      '每周任务与奖励',
      '社区排行榜',
      '基础学习路径',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: '进阶刷题，突破瓶颈',
    monthlyPrice: 29,
    yearlyPrice: 290,
    highlight: true,
    badge: '最受欢迎',
    cta: '升级 Pro',
    features: [
      '免费版全部功能',
      '无限挑战提交',
      '全部学习路径',
      '深度分析报告',
      '解题历史导出',
      '专属精选题集',
      '免广告体验',
    ],
  },
  {
    id: 'pro_plus',
    name: 'Pro+',
    tagline: '极致体验，AI 加持高效学习',
    monthlyPrice: 69,
    yearlyPrice: 690,
    badge: '顶配',
    cta: '升级 Pro+',
    features: [
      'Pro 全部功能',
      'AI 解题助手（无限次）',
      '1 对 1 导师答疑',
      '企业级真题库',
      '面试模拟评测',
      '优先客服支持',
      '提前体验新功能',
    ],
  },
];

/** 对比表单元格值：布尔 → ✓/—，字符串 → 原样展示 */
export type CellValue = boolean | string;

export interface ComparisonRow {
  feature: string;
  free: CellValue;
  pro: CellValue;
  pro_plus: CellValue;
}

export const COMPARISON: ComparisonRow[] = [
  { feature: '每日挑战', free: true, pro: true, pro_plus: true },
  { feature: '每周任务与奖励', free: true, pro: true, pro_plus: true },
  { feature: '社区排行榜', free: true, pro: true, pro_plus: true },
  { feature: '挑战提交次数', free: '每日 20 次', pro: '无限', pro_plus: '无限' },
  { feature: '学习路径', free: '基础 3 条', pro: '全部', pro_plus: '全部' },
  { feature: '深度分析报告', free: false, pro: true, pro_plus: true },
  { feature: '解题历史导出', free: false, pro: true, pro_plus: true },
  { feature: '专属精选题集', free: false, pro: true, pro_plus: true },
  { feature: 'AI 解题助手', free: false, pro: '每月 50 次', pro_plus: '无限' },
  { feature: '1 对 1 导师答疑', free: false, pro: false, pro_plus: '每月 4 次' },
  { feature: '企业级真题库', free: false, pro: false, pro_plus: true },
  { feature: '面试模拟评测', free: false, pro: false, pro_plus: true },
  { feature: '优先客服支持', free: false, pro: false, pro_plus: true },
  { feature: '广告', free: '有', pro: '无', pro_plus: '无' },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQS: FaqItem[] = [
  {
    q: '如何升级会员？',
    a: '选择 Pro 或 Pro+ 方案，点击「升级」按钮完成支付即可立即解锁全部权益。当前为预览阶段，购买功能即将上线。',
  },
  {
    q: '可以随时取消吗？',
    a: '可以。你可以在账户设置中随时取消订阅，取消后在当前计费周期结束前继续享受会员权益。',
  },
  {
    q: '支持哪些支付方式？',
    a: '我们支持微信、支付宝以及主流信用卡。年付方案还可享受额外折扣。',
  },
  {
    q: '是否支持退款？',
    a: '订阅 7 天内且未大量使用会员权益的情况下支持全额退款，详情请参考退款政策。',
  },
  {
    q: 'Pro 和 Pro+ 有什么区别？',
    a: 'Pro 面向进阶刷题用户，提供无限提交、深度分析与全部学习路径；Pro+ 在此基础上增加 AI 解题助手、导师答疑与企业真题库，适合求职冲刺。',
  },
  {
    q: '年付有优惠吗？',
    a: '有。选择年付相比月付可节省约 17%，相当于免费多用两个月。',
  },
];

export interface PriceBreakdown {
  /** 展示价格，如 "¥29" */
  display: string;
  /** 单位，如 "/月"、"/年"，免费为 "" */
  unit: string;
  /** 年付时的月均价（仅 yearly 且非免费） */
  monthlyEquivalent?: number;
  /** 年付相对月付的节省百分比（仅 yearly 且有优惠） */
  savingsPct?: number;
}

/** 按 id 取 plan，未知/缺失则回退到 Pro（结账默认档）。 */
export function getPlan(id: PlanId | string | null | undefined): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[1];
}

/** 计算 plan 在某计费周期下的展示价 / 月均价 / 年付节省百分比。会员页与结账页共用。 */
export function computePrice(plan: Plan, cycle: BillingCycle): PriceBreakdown {
  const price = cycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
  if (price === 0) return { display: '¥0', unit: '' };
  if (cycle === 'monthly') return { display: `¥${price}`, unit: '/月' };

  const monthlyEquivalent = Math.round(price / 12);
  let savingsPct: number | undefined;
  const monthlyAnnual = plan.monthlyPrice * 12;
  if (plan.yearlyPrice < monthlyAnnual) {
    savingsPct = Math.round(((monthlyAnnual - plan.yearlyPrice) / monthlyAnnual) * 100);
  }
  return { display: `¥${price}`, unit: '/年', monthlyEquivalent, savingsPct };
}
