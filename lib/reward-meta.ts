import {
  Bug, Moon, Gauge, Building2, Crown, Palette, MoonStar, Trees,
  Sparkles, Rainbow, Snowflake, Package, type LucideIcon,
} from 'lucide-react';
import type { RewardCategory } from '@/lib/api/types';

/** 后端 Reward.Icon（kebab 字符串）→ lucide 图标。 */
export const REWARD_ICON: Record<string, LucideIcon> = {
  bug: Bug,
  moon: Moon,
  gauge: Gauge,
  'building-2': Building2,
  crown: Crown,
  palette: Palette,
  'moon-star': MoonStar,
  trees: Trees,
  sparkles: Sparkles,
  rainbow: Rainbow,
  snowflake: Snowflake,
  package: Package,
};

export const CATEGORY_LABEL: Record<RewardCategory, string> = {
  Title: '称号',
  Theme: '主题',
  StreakFreeze: '连续保护',
};

export const CATEGORY_ORDER: RewardCategory[] = ['Title', 'Theme', 'StreakFreeze'];
