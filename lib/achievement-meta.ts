import type { AchievementCategoryName, AchievementRarityName } from './api/types';

/**
 * 稀有度展示配置。Tailwind 类为完整字面量（便于 JIT 扫描），按语义色：灰/绿/蓝/紫/金/玫红。
 * 这些是数据语义强调色，不与品牌绿主色冲突。
 */
export const RARITY: Record<
  AchievementRarityName,
  { label: string; text: string; bg: string; iconBg: string; border: string }
> = {
  Common: { label: '普通', text: 'text-slate-600', bg: 'bg-slate-100', iconBg: 'bg-slate-100', border: 'border-slate-200' },
  Uncommon: { label: '优良', text: 'text-emerald-700', bg: 'bg-emerald-100', iconBg: 'bg-emerald-100', border: 'border-emerald-200' },
  Rare: { label: '稀有', text: 'text-sky-700', bg: 'bg-sky-100', iconBg: 'bg-sky-100', border: 'border-sky-200' },
  Epic: { label: '史诗', text: 'text-violet-700', bg: 'bg-violet-100', iconBg: 'bg-violet-100', border: 'border-violet-200' },
  Legendary: { label: '传说', text: 'text-amber-700', bg: 'bg-amber-100', iconBg: 'bg-amber-100', border: 'border-amber-200' },
  Mythic: { label: '神话', text: 'text-rose-700', bg: 'bg-rose-100', iconBg: 'bg-rose-100', border: 'border-rose-200' },
};

/** 分类中文名。 */
export const CATEGORY_LABEL: Record<AchievementCategoryName, string> = {
  General: '通用',
  Coding: '编程',
  Challenges: '挑战',
  Learning: '学习',
  Community: '社区',
  Streak: '连续打卡',
  Mastery: '精通',
  Speed: '速度',
  Quality: '质量',
  Special: '特殊',
  Seasonal: '季节',
  Event: '活动',
};

/** 稀有度排序权重（高 → 低），用于成就墙内排序。 */
export const RARITY_RANK: Record<AchievementRarityName, number> = {
  Mythic: 6,
  Legendary: 5,
  Epic: 4,
  Rare: 3,
  Uncommon: 2,
  Common: 1,
};
